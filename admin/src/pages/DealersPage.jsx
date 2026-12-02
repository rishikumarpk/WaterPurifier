import { updateDealerApproval } from '../services/adminService';

export default function DealersPage({ dealers }) {
  const pendingCount = dealers.filter((d) => d.dealerStatus === 'pending').length;

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Dealer Approvals</h1>
        <span className="muted">{pendingCount} pending review</span>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>Business</th>
              <th>Contact</th>
              <th>GST / Address</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {dealers.length === 0 ? (
              <tr>
                <td colSpan={5} className="empty-cell">
                  No dealer applications yet.
                </td>
              </tr>
            ) : (
              dealers.map((dealer) => (
                <tr key={dealer.id}>
                  <td>
                    <strong>{dealer.businessName || '—'}</strong>
                    <div className="muted">{dealer.name}</div>
                  </td>
                  <td>
                    <div>{dealer.email}</div>
                    <div className="muted">{dealer.phone}</div>
                  </td>
                  <td>
                    <div>{dealer.gstNumber || 'No GST'}</div>
                    <div className="muted">{dealer.address}</div>
                  </td>
                  <td>
                    <span className={`badge badge-${dealer.dealerStatus || 'pending'}`}>
                      {dealer.dealerStatus || 'pending'}
                    </span>
                  </td>
                  <td>
                    <div className="actions-row">
                      <button
                        className="btn btn-success"
                        disabled={dealer.dealerStatus === 'approved'}
                        onClick={() => updateDealerApproval(dealer.id, 'approved')}
                      >
                        Approve
                      </button>
                      <button
                        className="btn btn-danger"
                        disabled={dealer.dealerStatus === 'rejected'}
                        onClick={() => updateDealerApproval(dealer.id, 'rejected')}
                      >
                        Reject
                      </button>
                    </div>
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
