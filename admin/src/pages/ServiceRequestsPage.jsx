import { updateServiceRequestStatus } from '../services/adminService';

const SERVICE_STATUSES = ['open', 'scheduled', 'completed', 'cancelled'];

export default function ServiceRequestsPage({ serviceRequests }) {
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Service Requests</h1>
        <span className="muted">{serviceRequests.length} total requests</span>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Customer</th>
              <th>Purifier & Issue</th>
              <th>Preferred Slot & Address</th>
              <th>Status</th>
              <th>Update</th>
            </tr>
          </thead>
          <tbody>
            {serviceRequests.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-cell">
                  No service requests submitted yet.
                </td>
              </tr>
            ) : (
              serviceRequests.map((req) => (
                <tr key={req.id}>
                  <td>
                    <strong>{req.customerName || 'Customer'}</strong>
                    <div className="muted">
                      {new Date(req.createdAt).toLocaleDateString('en-IN')}
                    </div>
                  </td>
                  <td>
                    <strong>{req.issueType}</strong>
                    <div className="muted">{req.purifierModel}</div>
                    {req.notes && <div className="muted">Notes: {req.notes}</div>}
                  </td>
                  <td>
                    <div>{req.preferredDate}</div>
                    <div className="muted">{req.address}</div>
                  </td>
                  <td>
                    <span className={`badge badge-${req.status || 'open'}`}>
                      {req.status || 'open'}
                    </span>
                  </td>
                  <td>
                    <select
                      className="select"
                      value={req.status || 'open'}
                      onChange={(e) =>
                        updateServiceRequestStatus(req.id, e.target.value)
                      }
                    >
                      {SERVICE_STATUSES.map((s) => (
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
