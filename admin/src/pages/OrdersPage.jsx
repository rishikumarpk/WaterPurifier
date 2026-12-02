import { useState } from 'react';
import { updateOrderStatus } from '../services/adminService';

const ORDER_STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

export default function OrdersPage({ orders }) {
  const [filterRole, setFilterRole] = useState('all');

  const visibleOrders = orders.filter(
    (o) => filterRole === 'all' || o.userRole === filterRole
  );

  const totalRevenue = visibleOrders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Orders Management</h1>
        <select
          className="select"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
        >
          <option value="all">All Roles</option>
          <option value="customer">Customers Only</option>
          <option value="dealer">Dealers Only</option>
        </select>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Orders</div>
          <div className="stat-value">{visibleOrders.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Pending</div>
          <div className="stat-value">
            {visibleOrders.filter((o) => o.status === 'pending').length}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Order Volume</div>
          <div className="stat-value">₹{totalRevenue.toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Customer / Dealer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            {visibleOrders.length === 0 ? (
              <tr>
                <td colSpan={6} className="empty-cell">
                  No orders found. Customer and dealer orders from the mobile app appear here in real time.
                </td>
              </tr>
            ) : (
              visibleOrders.map((order) => (
                <tr key={order.id}>
                  <td>
                    <strong>{order.id.slice(0, 8)}</strong>
                    <div className="muted">
                      {new Date(order.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </td>
                  <td>
                    <strong>{order.businessName || order.customerName || 'User'}</strong>
                    <div className="muted">
                      Role: {order.userRole || 'customer'} • {order.phone}
                    </div>
                    <div className="muted">{order.shippingAddress}</div>
                  </td>
                  <td>
                    {(order.items || []).map((item, idx) => (
                      <div key={idx}>
                        {item.quantity} × {item.name}
                      </div>
                    ))}
                  </td>
                  <td>
                    <strong>₹{(order.totalAmount || 0).toLocaleString('en-IN')}</strong>
                    <div className="muted">{order.paymentMethod}</div>
                  </td>
                  <td>
                    <span className={`badge badge-${order.status || 'pending'}`}>
                      {order.status || 'pending'}
                    </span>
                  </td>
                  <td>
                    <select
                      className="select"
                      value={order.status || 'pending'}
                      onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
