import React from 'react';

interface LateTask {
  id: number;
  employeeName: string;
  taskTitle: string;
  startDate: string;
  deadline: string;
  completionPercentage: number;
  expiredDays: number;
}

interface LateTasksReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  lateTasks: LateTask[];
  formatDate: (dateString: string) => string;
}

const LateTasksReportModal: React.FC<LateTasksReportModalProps> = ({
  isOpen,
  onClose,
  lateTasks,
  formatDate
}) => {
  if (!isOpen) return null;

  const getExpiredDaysColor = (days: number) => {
    if (days <= 7) return '#ff9800'; // Orange for 1-7 days
    if (days <= 30) return '#f44336'; // Red for 8-30 days
    return '#9c27b0'; // Purple for 30+ days
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={e => e.stopPropagation()}>
        <div style={headerStyle}>
          <h2 style={{ margin: 0 }}>Late Tasks Report</h2>
          <button onClick={onClose} style={closeButtonStyle}>×</button>
        </div>

        <div style={summaryStyle}>
          <div style={summaryItemStyle}>
            <span style={summaryLabelStyle}>Total Late Tasks:</span>
            <span style={summaryValueStyle}>{lateTasks.length}</span>
          </div>
          <div style={summaryItemStyle}>
            <span style={summaryLabelStyle}>Most Expired:</span>
            <span style={summaryValueStyle}>
              {lateTasks.length > 0 ? `${lateTasks[0].expiredDays} days` : 'N/A'}
            </span>
          </div>
        </div>

        {lateTasks.length === 0 ? (
          <div style={emptyStyle}>
            <p style={{ fontSize: '16px', marginBottom: '10px' }}>🎉 No late tasks found!</p>
            <p style={{ color: '#666', fontSize: '14px' }}>All tasks are on track or completed.</p>
          </div>
        ) : (
          <div style={tableContainerStyle}>
            <table style={tableStyle}>
              <thead>
                <tr style={tableHeaderStyle}>
                  <th style={tableHeaderCellStyle}>#</th>
                  <th style={tableHeaderCellStyle}>Employee</th>
                  <th style={tableHeaderCellStyle}>Task Title</th>
                  <th style={tableHeaderCellStyle}>Start Date</th>
                  <th style={tableHeaderCellStyle}>Finish Date</th>
                  <th style={tableHeaderCellStyle}>% Complete</th>
                  <th style={tableHeaderCellStyle}>Expired Days</th>
                </tr>
              </thead>
              <tbody>
                {lateTasks.map((task, index) => (
                  <tr key={task.id} style={tableRowStyle}>
                    <td style={tableCellStyle}>{index + 1}</td>
                    <td style={tableCellStyle}>
                      <span style={employeeNameStyle}>{task.employeeName}</span>
                    </td>
                    <td style={tableCellStyle}>{task.taskTitle}</td>
                    <td style={tableCellStyle}>{formatDate(task.startDate)}</td>
                    <td style={tableCellStyle}>{formatDate(task.deadline)}</td>
                    <td style={tableCellStyle}>
                      <span style={{
                        ...completionBadgeStyle,
                        backgroundColor: task.completionPercentage >= 70 ? '#4caf50' : 
                                       task.completionPercentage >= 40 ? '#ff9800' : '#f44336'
                      }}>
                        {task.completionPercentage}%
                      </span>
                    </td>
                    <td style={tableCellStyle}>
                      <span style={{
                        ...expiredBadgeStyle,
                        backgroundColor: getExpiredDaysColor(task.expiredDays),
                        color: 'white'
                      }}>
                        {task.expiredDays} {task.expiredDays === 1 ? 'day' : 'days'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div style={footerStyle}>
          <button onClick={onClose} style={closeBtnStyle}>
            Close
          </button>
          <button 
            onClick={() => window.print()} 
            style={printBtnStyle}
          >
            Print Report
          </button>
        </div>
      </div>
    </div>
  );
};

// Styles
const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '12px',
  width: '95%',
  maxWidth: '1200px',
  maxHeight: '90vh',
  display: 'flex',
  flexDirection: 'column',
  boxShadow: '0 4px 20px rgba(0, 0, 0, 0.2)',
};

const headerStyle: React.CSSProperties = {
  padding: '20px 24px',
  borderBottom: '2px solid #f0f0f0',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};

const closeButtonStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  fontSize: '28px',
  cursor: 'pointer',
  color: '#666',
  padding: '0 8px',
};

const summaryStyle: React.CSSProperties = {
  padding: '16px 24px',
  backgroundColor: '#f8f9fa',
  borderBottom: '1px solid #e0e0e0',
  display: 'flex',
  gap: '32px',
};

const summaryItemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

const summaryLabelStyle: React.CSSProperties = {
  color: '#666',
  fontSize: '14px',
  fontWeight: '500',
};

const summaryValueStyle: React.CSSProperties = {
  fontSize: '18px',
  fontWeight: 'bold',
  color: '#333',
};

const tableContainerStyle: React.CSSProperties = {
  overflowY: 'auto',
  flex: 1,
  padding: '0 24px',
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  marginTop: '16px',
};

const tableHeaderStyle: React.CSSProperties = {
  backgroundColor: '#f5f5f5',
};

const tableHeaderCellStyle: React.CSSProperties = {
  padding: '14px 12px',
  textAlign: 'left',
  fontSize: '14px',
  fontWeight: 'bold',
  color: '#555',
  borderBottom: '2px solid #ddd',
};

const tableRowStyle: React.CSSProperties = {
  borderBottom: '1px solid #eee',
};

const tableCellStyle: React.CSSProperties = {
  padding: '14px 12px',
  fontSize: '14px',
};

const employeeNameStyle: React.CSSProperties = {
  fontWeight: '500',
  color: '#2196f3',
};

const completionBadgeStyle: React.CSSProperties = {
  padding: '4px 10px',
  borderRadius: '12px',
  color: 'white',
  fontWeight: 'bold',
  fontSize: '12px',
  display: 'inline-block',
};

const expiredBadgeStyle: React.CSSProperties = {
  padding: '4px 10px',
  borderRadius: '12px',
  fontWeight: 'bold',
  fontSize: '12px',
  display: 'inline-block',
};

const emptyStyle: React.CSSProperties = {
  padding: '60px 24px',
  textAlign: 'center',
  color: '#999',
};

const footerStyle: React.CSSProperties = {
  padding: '20px 24px',
  borderTop: '1px solid #e0e0e0',
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
  marginTop: '16px',
};

const closeBtnStyle: React.CSSProperties = {
  padding: '10px 20px',
  backgroundColor: '#f5f5f5',
  color: '#666',
  border: '1px solid #ddd',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '500',
  cursor: 'pointer',
};

const printBtnStyle: React.CSSProperties = {
  padding: '10px 20px',
  backgroundColor: '#2196f3',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  fontSize: '14px',
  fontWeight: '500',
  cursor: 'pointer',
};

export default LateTasksReportModal;
