
import { useEffect, useMemo, useState } from "react";
import "./index.css";

const emptyForm = {
  name: "",
  email: "",
  phoneNumber: "",
  age: "",
  gender: "",
  city: "",
  role: "User",
};

function App() {
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [message, setMessage] = useState("");
  const [apiError, setApiError] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  useEffect(() => {
  if (!message && !apiError) return;

  const timer = setTimeout(() => {
    setMessage("");
    setApiError("");
  }, 3500);

  return () => clearTimeout(timer);
}, [message, apiError]);

  const fetchUsers = async () => {
    try {
      setApiError("");
      const response = await fetch("/api/users");

      if (!response.ok) throw new Error("Unable to load users");

      const data = await response.json();
      setUsers(data);
    } catch (error) {
      console.error(error);
      setApiError("Unable to load users. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setApiError("");

    if (!form.name.trim() || !form.email.trim()) {
      setApiError("Name and email are required.");
      return;
    }

    const payload = {
      ...form,
      name: form.name.trim(),
      email: form.email.trim(),
      age: form.age ? Number(form.age) : null,
    };

    try {
      const response = await fetch(
        editId ? `/api/users/${editId}` : "/api/users",
        {
          method: editId ? "PUT" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error("Unable to save user");

      setMessage(editId ? "User updated successfully!" : "User added successfully!");
      resetForm();
      await fetchUsers();
    } catch (error) {
      console.error(error);
      setApiError("Could not save user. Please try again.");
    }
  };

  const editUser = (user) => {
    setForm({
      name: user.name || "",
      email: user.email || "",
      phoneNumber: user.phoneNumber || "",
      age: user.age ?? "",
      gender: user.gender || "",
      city: user.city || "",
      role: user.role || "User",
    });
    setEditId(user.id);
    setMessage("");
    setApiError("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;

    try {
      setApiError("");
      const response = await fetch(`/api/users/${id}`, {
        method: "DELETE",
      });

      if (!response.ok) throw new Error("Unable to delete user");

      setMessage("User deleted successfully!");
      if (editId === id) resetForm();
      await fetchUsers();
    } catch (error) {
      console.error(error);
      setApiError("Could not delete user. Please try again.");
    }
  };

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (user.name || "").toLowerCase().includes(searchText) ||
        (user.email || "").toLowerCase().includes(searchText);

      const matchesRole =
        roleFilter === "All" || (user.role || "User") === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const adminCount = users.filter((user) => user.role === "Admin").length;
  const managerCount = users.filter((user) => user.role === "Manager").length;
  const regularCount = users.filter((user) => !user.role || user.role === "User").length;

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">U</div>
          <span>User<span className="brand-light">Flow</span></span>
        </div>

        <p className="sidebar-label">MENU</p>
        <nav className="side-nav">
          <a className="nav-link active" href="#dashboard">
            <span>▦</span> Dashboard
          </a>
          <a className="nav-link" href="#users">
            <span>♙</span> Users
          </a>
          <a className="nav-link" href="#user-form">
            <span>＋</span> Add User
          </a>
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-help"> 
            <div className="help-icon">✦</div>
            <strong>Manage smarter</strong>
            <p>Keep all your user information organized in one place.</p>
          </div>
          <div className="sidebar-footer">
            <div className="profile-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Admin account</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content" id="dashboard">
        <header className="topbar">
          <div>
            <p className="breadcrumb">Workspace / <strong>Dashboard</strong></p>
            <h1>Dashboard Overview</h1>
            <p className="page-subtitle">Welcome back! Here's what's happening with your users.</p>
          </div>
          <button className="top-add-button" onClick={() => {
            resetForm();
            document.getElementById("user-form")?.scrollIntoView({ behavior: "smooth" });
          }}>
            <span>＋</span> Add New User
          </button>
        </header>

        {message && <div className="alert success-alert">✓ {message}</div>}
        {apiError && <div className="alert error-alert">! {apiError}</div>}
<div className="overview-grid">
       
<section className="stats-grid">

  <div className="stat-card">
    <div className="stat-top">
      <span className="stat-icon">♙</span>
      <span className="stat-tag">All users</span>
    </div>
    <p>Total Users</p>
    <h2>{users.length}</h2>
    <small>100% of all accounts</small>
    <div className="stat-progress">
      <div style={{ width: "100%" }}></div>
    </div>
    <span className="stat-footer">All registered users</span>
  </div>

  <div className="stat-card">
    <div className="stat-top">
      <span className="stat-icon">♛</span>
      <span className="stat-tag">Admin access</span>
    </div>
    <p>Administrators</p>
    <h2>{adminCount}</h2>
    <small>{users.length ? Math.round(adminCount / users.length * 100) : 0}% of all accounts</small>
    <div className="stat-progress">
      <div className="admin-progress"
        style={{ width: `${users.length ? adminCount / users.length * 100 : 0}%` }}>
      </div>
    </div>
    <span className="stat-footer">System access</span>
  </div>

  <div className="stat-card">
    <div className="stat-top">
      <span className="stat-icon">♧</span>
      <span className="stat-tag">Team leads</span>
    </div>
    <p>Managers</p>
    <h2>{managerCount}</h2>
    <small>{users.length ? Math.round(managerCount / users.length * 100) : 0}% of all accounts</small>
    <div className="stat-progress">
      <div className="manager-progress"
        style={{ width: `${users.length ? managerCount / users.length * 100 : 0}%` }}>
      </div>
    </div>
    <span className="stat-footer">Team management</span>
  </div>

  <div className="stat-card">
    <div className="stat-top">
      <span className="stat-icon">◎</span>
      <span className="stat-tag">Standard access</span>
    </div>
    <p>Regular Users</p>
    <h2>{regularCount}</h2>
    <small>{users.length ? Math.round(regularCount / users.length * 100) : 0}% of all accounts</small>
    <div className="stat-progress">
      <div className="regular-progress"
        style={{ width: `${users.length ? regularCount / users.length * 100 : 0}%` }}>
      </div>
    </div>
    <span className="stat-footer">Standard accounts</span>
  </div>

</section>


<section className="analytics-panel">
  <div className="analytics-heading">
    <div>
      <h2>User Analytics</h2>
      <p>Overview of users by role</p>
    </div>
    <span className="analytics-period">Live Overview</span>
  </div>

  <div className="analytics-content">
    <div className="donut-chart">
      <div
        className="donut-ring"
        style={{
          background: `conic-gradient(
            #f07835 0% ${users.length ? (adminCount / users.length) * 100 : 0}%,
            #34353b ${users.length ? (adminCount / users.length) * 100 : 0}% ${users.length ? ((adminCount + managerCount) / users.length) * 100 : 0}%,
            #ffb17f ${users.length ? ((adminCount + managerCount) / users.length) * 100 : 0}% 100%
          )`
        }}
      >
        <div className="donut-center">
          <strong>{users.length}</strong>
          <span>Total Users</span>
        </div>
      </div>
    </div>

    <div className="analytics-legend">
      <div className="legend-item">
        <span className="legend-dot admin-dot"></span>
        <div>
          <strong>Administrators</strong>
          <span>{adminCount} users</span>
        </div>
        <b>{users.length ? Math.round((adminCount / users.length) * 100) : 0}%</b>
      </div>

      <div className="legend-item">
        <span className="legend-dot manager-dot"></span>
        <div>
          <strong>Managers</strong>
          <span>{managerCount} users</span>
        </div>
        <b>{users.length ? Math.round((managerCount / users.length) * 100) : 0}%</b>
      </div>

      <div className="legend-item">
        <span className="legend-dot user-dot"></span>
        <div>
          <strong>Regular Users</strong>
          <span>{regularCount} users</span>
        </div>
        <b>{users.length ? Math.round((regularCount / users.length) * 100) : 0}%</b>
      </div>
    </div>
  </div>
</section>
</div>




        <section className="content-grid">
          <div className="panel users-panel" id="users">
            <div className="panel-heading">
              <div>
                <h2>All Users</h2>
                <p>Manage and view your registered users.</p>
              </div>
              <span className="user-count">{filteredUsers.length} users</span>
            </div>

            <div className="toolbar">
              <div className="search-box">
                <span>⌕</span>
                <input
                  type="text"
                  placeholder="Search by name or email..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <select
                className="filter-select"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <option value="All">All roles</option>
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
                <option value="User">User</option>
              </select>
            </div>

            {loading ? (
              <div className="empty-state">Loading users...</div>
            ) : filteredUsers.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">♙</div>
                <h3>No users found</h3>
                <p>Try changing your search or add a new user.</p>
              </div>
            ) : (
              <div className="table-wrap">
                <table className="users-table">
                  <thead>
                    <tr>
                      <th>USER</th>
                      <th>PHONE</th>
                      <th>CITY</th>
                      <th>ROLE</th>
                      <th>AGE</th>
                      <th>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user.id}>
                        <td>
                          <div className="user-cell">
                            <div className="user-avatar">
                              {(user.name || "?").charAt(0).toUpperCase()}
                            </div>
                            <div className="user-info">
                              <strong>{user.name}</strong>
                              <span>{user.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>{user.phoneNumber || "—"}</td>
                        <td>{user.city || "—"}</td>
                        <td>
                          <span className={`role-badge ${(user.role || "User").toLowerCase()}`}>
                            {user.role || "User"}
                          </span>
                        </td>
                        <td>{user.age || "—"}</td>
                        <td>
                          <div className="action-buttons">
                            <button className="edit-button" onClick={() => editUser(user)} title="Edit user">✎</button>
                            <button className="delete-button" onClick={() => deleteUser(user.id)} title="Delete user">⌫</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="table-footer">
              Showing <strong>{filteredUsers.length}</strong> of <strong>{users.length}</strong> users
            </div>
          </div>

          <div className="panel form-panel" id="user-form">
            <div className="panel-heading form-heading">
              <div>
                <h2>{editId ? "Edit User" : "Add New User"}</h2>
                <p>{editId ? "Update user information." : "Enter details to create an account."}</p>
              </div>
              <span className="form-heading-icon">＋</span>
            </div>

            <form onSubmit={handleSubmit} className="user-form">
              <label>Full Name <span>*</span></label>
              <input name="name" value={form.name} onChange={handleChange} placeholder="e.g. John Smith" required />

              <label>Email Address <span>*</span></label>
              <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="john@example.com" required />

              <label>Phone Number</label>
              <input name="phoneNumber" type="tel" value={form.phoneNumber} onChange={handleChange} placeholder="Enter phone number" />

              <div className="form-row">
                <div>
                  <label>Age</label>
                  <input name="age" type="number" min="1" value={form.age} onChange={handleChange} placeholder="Age" />
                </div>
                <div>
                  <label>Gender</label>
                  <select name="gender" value={form.gender} onChange={handleChange}>
                    <option value="">Select</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <label>City</label>
              <input name="city" value={form.city} onChange={handleChange} placeholder="Enter city" />

              <label>User Role</label>
              <select name="role" value={form.role} onChange={handleChange}>
                <option value="User">User</option>
                <option value="Admin">Admin</option>
                <option value="Manager">Manager</option>
              </select>

              <div className="form-actions">
                <button type="button" className="cancel-button" onClick={resetForm}>Clear</button>
                <button type="submit" className="save-button">
                  {editId ? "Update User" : "Create User"} <span>→</span>
                </button>
              </div>
            </form>
          </div>
        </section>
        

        <footer className="page-footer">
          <span>© 2026 UserFlow Dashboard</span>
          <span>Made for better user management</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
