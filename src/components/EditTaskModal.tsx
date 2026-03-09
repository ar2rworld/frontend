import React, { useState, FormEvent, useEffect } from 'react';
import { Comment } from "../types";

interface EditTaskModalProps {
  isOpen: boolean;
  task: {
    id: number;
    employeeId: number;
    title: string;
    description: string;
    startDate: string;
    deadline: string;
    difficulty?: number;
    completionPercentage: number;
    comments?: Comment[];
  } | undefined;
  onClose: () => void;
  onSubmit: (updatedTask: {
    id: number;
    employeeId: number;
    title: string;
    description: string;
    startDate: string;
    deadline: string;
    difficulty: number;
    completionPercentage: number;
    comments: Comment[];
  }) => Promise<void>;
}

const EditTaskModal: React.FC<EditTaskModalProps> = ({
  isOpen,
  task,
  onClose,
  onSubmit
}) => {
  // Initialize state with task values when task changes
  const now = new Date().toISOString();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [difficulty, setDifficulty] = useState(5);
  const [completion, setCompletion] = useState(0);
  const [deadline, setDeadline] = useState('');
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Update state when task changes
  useEffect(() => {
    if (task) {
      console.log("use f", task.description, "task", task)
      setTitle(task.title ?? '');
      setDescription(task.description ?? '');
      setDifficulty(task.difficulty ?? 5);
      setCompletion(task.completionPercentage ?? 0);
      setDeadline(task.deadline ?? '');
      setComments(task.comments ?? [{id: 1, taskId: 0, text: "sample", createdAt: now, authorName: "admin"},{id: 1, taskId: 0, text: "sample comment", createdAt: now, authorName: "admin"}, {id: 1, taskId: 0, text: "yeah!!!", createdAt: now, authorName: "admin"}]);
    }
  }, [task]);

  if (!isOpen || !task) return null;

  const formatDateForDisplay = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateString;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onSubmit({
        id: task.id,
        employeeId: task.employeeId,
        title,
        description,
        startDate: task.startDate,
        deadline,
        difficulty,
        completionPercentage: completion,
        comments: comments,
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={overlayStyle} onClick={onClose}>
      <div style={modalStyle} onClick={e => e.stopPropagation()}>
        <h2 style={{ marginTop: 0, marginBottom: '20px' }}>Edit Task</h2>

        {error && <div style={errorStyle}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: '30px' }}>
            
            {/* LEFT SIDE */}
            <div style={{ flex: 1 }}>
              <div style={fieldGroupStyle}>
                <label style={labelStyle}>Title</label>
                <input
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={fieldGroupStyle}>
                <label style={labelStyle}>Description</label>
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={4}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={fieldGroupStyle}>
                <label style={labelStyle}>Start Date</label>
                <input
                  type="text"
                  value={formatDateForDisplay(task.startDate)}
                  disabled
                  style={{ ...inputStyle, backgroundColor: '#f5f5f5' }}
                />
              </div>

              <div style={fieldGroupStyle}>
                <label style={labelStyle}>Deadline</label>
                <input
                  type="date"
                  value={deadline.split('T')[0]} // Handle ISO date strings
                  onChange={e => setDeadline(e.target.value)}
                  required
                  style={inputStyle}
                />
              </div>

              <h3 style={sectionTitle}>Completion Status</h3>

              <div style={fieldGroupStyle}>
                <label style={labelStyle}>Difficulty (1-10)</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={difficulty}
                    onChange={e => setDifficulty(parseInt(e.target.value))}
                    style={{ flex: 1 }}
                  />
                  <span style={{ minWidth: '30px' }}>{difficulty}</span>
                </div>
              </div>

              <div style={fieldGroupStyle}>
                <label style={labelStyle}>Completed %</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={completion}
                  onChange={e => setCompletion(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                  style={inputStyle}
                />
              </div>
            </div>

            {/* RIGHT SIDE */}
            <div style={{
              flex: 1,
              borderLeft: '1px solid #eee',
              paddingLeft: '20px'
            }}>
              <h3 style={sectionTitle}>Comments</h3>

              {(!comments || comments.length === 0) ? (
                <div style={{ color: '#888', textAlign: 'center', padding: '20px' }}>
                  No comments
                </div>
              ) : (
                <div style={{
                  maxHeight: '300px',
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}>
                  {comments.map(c => (
                    <div key={c.id} style={commentStyle}>
                      <div style={commentDate}>
                        {formatDateForDisplay(c.createdAt)}
                      </div>
                      <div>{c.text}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div style={footerStyle}>
            <button type="button" onClick={onClose} style={cancelBtn}>
              Cancel
            </button>
            <button type="submit" disabled={loading} style={saveBtn}>
              {loading ? 'Updating...' : 'Update Task'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditTaskModal;

const fieldGroupStyle: React.CSSProperties = {
  marginBottom: '15px'
};

const overlayStyle: React.CSSProperties = {
  position: 'fixed',
  inset: 0,
  backgroundColor: 'rgba(0,0,0,0.5)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000
};

const modalStyle: React.CSSProperties = {
  background: 'white',
  padding: '30px',
  borderRadius: '8px',
  width: '95%',
  maxWidth: '900px',
  maxHeight: '90vh',
  overflowY: 'auto'
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontWeight: 'bold',
  marginTop: '15px',
  marginBottom: '6px'
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px',
  border: '1px solid #ccc',
  borderRadius: '4px',
  fontSize: '14px'
};

const sectionTitle: React.CSSProperties = {
  marginTop: '25px',
  borderBottom: '2px solid #eee',
  paddingBottom: '6px'
};

const commentStyle: React.CSSProperties = {
  padding: '10px',
  backgroundColor: '#f9f9f9',
  borderRadius: '6px',
  border: '1px solid #eee'
};

const commentDate: React.CSSProperties = {
  fontSize: '12px',
  color: '#666',
  marginBottom: '4px'
};

const footerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '10px',
  marginTop: '30px'
};

const cancelBtn: React.CSSProperties = {
  padding: '10px 18px',
  backgroundColor: '#9e9e9e',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  fontWeight: 'bold',
  cursor: 'pointer'
};

const saveBtn: React.CSSProperties = {
  padding: '10px 18px',
  backgroundColor: '#2196f3',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  fontWeight: 'bold',
  cursor: 'pointer'
};

const errorStyle: React.CSSProperties = {
  padding: '10px',
  backgroundColor: '#ffebee',
  color: '#c62828',
  borderRadius: '4px',
  marginBottom: '15px'
};