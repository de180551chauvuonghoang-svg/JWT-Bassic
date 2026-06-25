import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

interface UserItem {
  id: number;
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
}

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [usersList, setUsersList] = useState<UserItem[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states for creating/editing users
  const [editId, setEditId] = useState<number | null>(null);
  const [formEmail, setFormEmail] = useState('');
  const [formPassword, setFormPassword] = useState('');
  const [formFullName, setFormFullName] = useState('');
  const [formRole, setFormRole] = useState('USER');

  const isAdmin = user?.role === 'ADMIN';

  const fetchUsers = async () => {
    if (!isAdmin) return;
    setLoadingUsers(true);
    setError('');
    try {
      const response: any = await api.get('/users');
      setUsersList(response.data);
    } catch (err: any) {
      setError(err.message || 'Lỗi khi tải danh sách người dùng');
    } finally {
      setLoadingUsers(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [user]);

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editId) {
        // Edit mode
        const payload: any = {
          email: formEmail,
          fullName: formFullName,
          role: formRole,
        };
        if (formPassword) {
          payload.password = formPassword;
        }
        await api.patch(`/users/${editId}`, payload);
        setSuccess('Cập nhật người dùng thành công!');
      } else {
        // Add mode
        if (!formPassword) {
          setError('Mật khẩu không được để trống khi tạo mới');
          return;
        }
        await api.post('/users', {
          email: formEmail,
          password: formPassword,
          fullName: formFullName,
          role: formRole,
        });
        setSuccess('Thêm người dùng mới thành công!');
      }

      // Reset form
      resetForm();
      // Reload list
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Đã có lỗi xảy ra');
    }
  };

  const handleEditClick = (item: UserItem) => {
    setEditId(item.id);
    setFormEmail(item.email);
    setFormFullName(item.fullName);
    setFormRole(item.role);
    setFormPassword(''); // Leave empty for no change
  };

  const handleDeleteClick = async (id: number) => {
    if (!window.confirm('Bạn có chắc chắn muốn xóa tài khoản này?')) return;
    setError('');
    setSuccess('');
    try {
      await api.delete(`/users/${id}`);
      setSuccess('Xóa tài khoản thành công!');
      fetchUsers();
    } catch (err: any) {
      setError(err.message || 'Lỗi khi xóa người dùng');
    }
  };

  const resetForm = () => {
    setEditId(null);
    setFormEmail('');
    setFormPassword('');
    setFormFullName('');
    setFormRole('USER');
  };

  return (
    <div className="dashboard-layout">
      {/* Navbar */}
      <nav className="navbar">
        <div className="nav-brand">🔐 System RBAC Dashboard</div>
        <div className="user-info-chip">
          <span>Xin chào, <strong>{user?.fullName}</strong></span>
          <span className={`badge ${user?.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
            {user?.role}
          </span>
          <button onClick={logout} className="btn btn-secondary" style={{ padding: '0.4rem 1rem', width: 'auto' }}>
            Đăng xuất
          </button>
        </div>
      </nav>

      <div className="main-content">
        {/* Banner */}
        <div className="welcome-banner">
          <div className="welcome-text">
            <h2>Chào mừng quay trở lại, {user?.fullName}!</h2>
            <p style={{ color: 'var(--text-secondary)' }}>
              {isAdmin 
                ? 'Bạn đang đăng nhập với quyền ADMIN. Bạn có toàn quyền quản lý hệ thống phân quyền.' 
                : 'Bạn đang đăng nhập với quyền USER. Bạn chỉ có thể xem hồ sơ cá nhân của mình.'}
            </p>
          </div>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ maxWidth: '100%' }}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success" style={{ maxWidth: '100%' }}>
            <span>✅</span>
            <span>{success}</span>
          </div>
        )}

        <div className="dashboard-grid">
          {/* Panel 1: Profile details */}
          <div className="panel-card">
            <h3>Hồ sơ cá nhân</h3>
            <div className="profile-detail">
              <div className="detail-item">
                <span>Họ và tên</span>
                <span>{user?.fullName}</span>
              </div>
              <div className="detail-item">
                <span>Email</span>
                <span>{user?.email}</span>
              </div>
              <div className="detail-item">
                <span>Vai trò</span>
                <span>
                  <span className={`badge ${user?.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
                    {user?.role}
                  </span>
                </span>
              </div>
              <div className="detail-item">
                <span>Mã số tài khoản</span>
                <span>#{user?.id}</span>
              </div>
            </div>
          </div>

          {/* Panel 2: Users Management (Admin only) */}
          {isAdmin && (
            <div className="panel-card">
              <h3>
                {editId ? 'Cập nhật tài khoản' : 'Thêm tài khoản mới'}
                {editId && (
                  <button onClick={resetForm} className="btn btn-secondary" style={{ width: 'auto', padding: '0.2rem 0.6rem', fontSize: '0.8rem' }}>
                    Hủy sửa
                  </button>
                )}
              </h3>

              <form onSubmit={handleFormSubmit} style={{ marginBottom: '2.5rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Họ và tên</label>
                    <input
                      type="text"
                      className="form-control"
                      value={formFullName}
                      onChange={(e) => setFormFullName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Email</label>
                    <input
                      type="email"
                      className="form-control"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Mật khẩu {editId && '(Để trống nếu giữ nguyên)'}</label>
                    <input
                      type="password"
                      className="form-control"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      required={!editId}
                    />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label>Vai trò</label>
                    <select
                      className="form-control"
                      value={formRole}
                      onChange={(e) => setFormRole(e.target.value)}
                      style={{ background: 'rgba(255, 255, 255, 0.04)', color: 'var(--text-primary)' }}
                    >
                      <option value="USER" style={{ background: 'var(--bg-secondary)', color: '#fff' }}>USER</option>
                      <option value="ADMIN" style={{ background: 'var(--bg-secondary)', color: '#fff' }}>ADMIN</option>
                    </select>
                  </div>
                </div>

                <button type="submit" className="btn">
                  {editId ? 'Lưu Thay Đổi' : 'Thêm Thành Viên'}
                </button>
              </form>

              <h3>Danh sách tài khoản hệ thống</h3>
              {loadingUsers ? (
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', color: 'var(--text-secondary)' }}>
                  <div className="spinner" style={{ width: '20px', height: '20px', borderWidth: '2px' }}></div>
                  <span>Đang tải danh sách...</span>
                </div>
              ) : (
                <div className="table-container">
                  <table className="custom-table">
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Họ tên</th>
                        <th>Email</th>
                        <th>Vai trò</th>
                        <th>Hành động</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usersList.map((item) => (
                        <tr key={item.id}>
                          <td>#{item.id}</td>
                          <td>{item.fullName}</td>
                          <td>{item.email}</td>
                          <td>
                            <span className={`badge ${item.role === 'ADMIN' ? 'badge-admin' : 'badge-user'}`}>
                              {item.role}
                            </span>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <button onClick={() => handleEditClick(item)} className="action-btn edit" title="Sửa">
                                ✏️
                              </button>
                              <button onClick={() => handleDeleteClick(item.id)} className="action-btn delete" title="Xóa" disabled={item.id === user?.id}>
                                🗑️
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
