import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { taskService } from '../services/TaskService';
import { Task } from '../types';
import { Comment } from '../types';
import AddTaskModal from '../components/AddTaskModal';
import EditTaskModal from 'components/EditTaskModal';

const TasksPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const employeeId = location.state?.employeeId as number | undefined;
  const employeeName = location.state?.employeeName as string | undefined;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedTask, setSelectedTask] = useState<number | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (!employeeId) {
      navigate('/dashboard');
      return;
    }
    loadTasks();
  }, [employeeId, navigate]);

  const loadTasks = async () => {
    if (!employeeId) return;
    
    try {
      setLoading(true);
      const taskList = await taskService.getByEmployeeId(employeeId);
      setTasks(taskList);
    } catch (error) {
      console.error('Failed to load tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = () => {
    setIsAddModalOpen(true);
  };

  const handleAddTask = async (title: string, description: string, startDate: string, deadline: string, difficulty: number) => {
    if (!employeeId) return;

    await taskService.create({
      employeeId,
      title,
      description,
      startDate,
      deadline,
      difficulty,
      completionPercentage: 0,
    });
    await loadTasks();
  };

  const handleUpdateTask = async (updatedTask: {id: number, employeeId: number, title: string, description: string, startDate: string, deadline: string, difficulty: number, completionPercentage: number, comments: Comment[]}) => {
    if (!employeeId) return;

    await taskService.update(updatedTask.id, {
      id: updatedTask.id,
      employeeId: updatedTask.employeeId,
      title: updatedTask.title,
      description: updatedTask.description,
      startDate: updatedTask.startDate,
      deadline: updatedTask.deadline,
      difficulty: updatedTask.difficulty,
      completionPercentage: updatedTask.completionPercentage,
      comments: updatedTask.comments,
    });
    await loadTasks();
  };

  const handleEdit = () => {
    if (selectedTask === null) {
      alert('Please select a task to edit');
      return;
    }
    setIsEditModalOpen(true);
  };

  const handleDelete = async () => {
    if (selectedTask === null) {
      alert('Please select a task to delete');
      return;
    }
    
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await taskService.delete(selectedTask);
        setSelectedTask(null);
        await loadTasks();
      } catch (error) {
        console.error('Failed to delete task:', error);
        alert('Failed to delete task');
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div style={{ padding: '20px', maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: '30px',
        borderBottom: '2px solid #eee',
        paddingBottom: '10px'
      }}>
        <div>
          <h1>Tasks</h1>
          <p style={{ margin: 0, color: '#666' }}>
            Employee: {employeeName} (ID: {employeeId})
          </p>
        </div>
        <button
          onClick={() => navigate('/dashboard')}
          style={{
            padding: '8px 16px',
            backgroundColor: '#757575',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Back to Dashboard
        </button>
      </div>

      <div style={{ 
        display: 'flex', 
        gap: '10px',
        marginBottom: '20px',
      }}>
        <button
          onClick={handleAdd}
          style={{
            padding: '10px 20px',
            backgroundColor: '#4caf50',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Add
        </button>
        <button
          onClick={handleEdit}
          disabled={selectedTask === null}
          style={{
            padding: '10px 20px',
            backgroundColor: selectedTask === null ? '#ccc' : '#2196f3',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: selectedTask === null ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
          }}
        >
          Edit
        </button>
        <button
          onClick={handleDelete}
          disabled={selectedTask === null}
          style={{
            padding: '10px 20px',
            backgroundColor: selectedTask === null ? '#ccc' : '#f44336',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: selectedTask === null ? 'not-allowed' : 'pointer',
            fontWeight: 'bold',
          }}
        >
          Delete
        </button>
      </div>

      <div style={{ 
        backgroundColor: 'white',
        border: '1px solid #ddd',
        borderRadius: '8px',
        overflow: 'hidden'
      }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            Loading tasks...
          </div>
        ) : (
          <table style={{ 
            width: '100%', 
            borderCollapse: 'collapse' 
          }}>
            <thead>
              <tr style={{ backgroundColor: '#f5f5f5' }}>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd', width: '60px' }}>#</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Name</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Start Date</th>
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Finish Date</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>% of Completion</th>
              </tr>
            </thead>
            <tbody>
              {tasks.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#999' }}>
                    No tasks found
                  </td>
                </tr>
              ) : (
                tasks.map((task, index) => (
                  <tr
                    key={task.id}
                    onClick={() => setSelectedTask(task.id)}
                    style={{
                      backgroundColor: selectedTask === task.id ? '#e3f2fd' : 'white',
                      cursor: 'pointer',
                      borderBottom: '1px solid #eee',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedTask !== task.id) {
                        e.currentTarget.style.backgroundColor = '#f9f9f9';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedTask !== task.id) {
                        e.currentTarget.style.backgroundColor = 'white';
                      }
                    }}
                  >
                    <td style={{ padding: '12px' }}>{index + 1}</td>
                    <td style={{ padding: '12px', fontWeight: 'bold' }}>{task.title}</td>
                    <td style={{ padding: '12px' }}>{formatDate(task.startDate)}</td>
                    <td style={{ padding: '12px' }}>{formatDate(task.deadline)}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        backgroundColor: task.completionPercentage >= 70 ? '#4caf50' : 
                                       task.completionPercentage >= 40 ? '#ff9800' : '#f44336',
                        color: 'white',
                        fontWeight: 'bold',
                      }}>
                        {task.completionPercentage}%
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {selectedTask && (
        <div style={{ 
          marginTop: '20px', 
          padding: '10px', 
          backgroundColor: '#e3f2fd',
          borderRadius: '4px',
          fontSize: '14px'
        }}>
          Selected Task ID: {selectedTask}
        </div>
      )}

      <AddTaskModal
        isOpen={isAddModalOpen}
        employeeId={employeeId || 0}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddTask}
      />
      
      <EditTaskModal
        isOpen={isEditModalOpen}
        task={tasks.find(task => task.id === selectedTask)}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleUpdateTask}
      />
    </div>
  );
};

export default TasksPage;
