import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { employeeService } from '../services/EmployeeService';
import { taskService } from '../services/TaskService';
import { Employee, Task } from '../types';
import AddEmployeeModal from '../components/AddEmployeeModal';
import EditEmployeeModal from '../components/EditEmployeeModal';
import LateTasksReportModal from '../components/LateTasksReportModal';

interface EmployeeWithStats extends Employee {
  taskCount: number;
  completedPercentage: number;
}

interface LateTask {
  id: number;
  employeeName: string;
  taskTitle: string;
  startDate: string;
  deadline: string;
  completionPercentage: number;
  expiredDays: number;
}

const DashboardPage: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [employees, setEmployees] = useState<EmployeeWithStats[]>([]);
  const [filteredEmployees, setFilteredEmployees] = useState<EmployeeWithStats[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [selectedEmployee, setSelectedEmployee] = useState<number | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState<boolean>(false);
  const [isReportModalOpen, setIsReportModalOpen] = useState<boolean>(false);
  const [lateTasks, setLateTasks] = useState<LateTask[]>([]);

  useEffect(() => {
    loadEmployees();
  }, []);

  useEffect(() => {
    if (searchQuery.trim() === '') {
      setFilteredEmployees(employees);
    } else {
      const filtered = employees.filter(emp =>
        emp.fullName.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredEmployees(filtered);
    }
  }, [searchQuery, employees]);

  const loadEmployees = async () => {
    try {
      setLoading(true);
      const employeeList = await employeeService.getAll();
      const allTasks = await taskService.getAll();
      
      const employeesWithStats: EmployeeWithStats[] = employeeList.map(emp => {
        const empTasks = allTasks.filter(task => task.employeeId === emp.id);
        const taskCount = empTasks.length;
        const completedPercentage = taskCount > 0
          ? Math.round(empTasks.reduce((sum, task) => sum + task.completionPercentage, 0) / taskCount)
          : 0;

        return {
          ...emp,
          taskCount,
          completedPercentage,
        };
      });

      setEmployees(employeesWithStats);
      setFilteredEmployees(employeesWithStats);
    } catch (error) {
      console.error('Failed to load employees:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadLateTasks = async () => {
    try {
      const allTasks = await taskService.getAll();
      const allEmployees = await employeeService.getAll();
      console.log(allTasks && allTasks[0])
      console.log(allEmployees && allEmployees[0])
      const today = new Date();
      const late: LateTask[] = [];

      allTasks.forEach(task => {
        const deadlineDate = new Date(task.deadline);
        const isLate = deadlineDate < today && task.completionPercentage < 100;
        
        if (isLate) {
          const expiredDays = Math.floor((today.getTime() - deadlineDate.getTime()) / (1000 * 60 * 60 * 24));
          console.log("task:", task)
          late.push({
            id: task.id,
            employeeName: task?.employeeName || 'Unknown',
            taskTitle: task.title,
            startDate: task.startDate,
            deadline: task.deadline,
            completionPercentage: task.completionPercentage,
            expiredDays
          });
        }
      });

      // Sort by most expired days first
      late.sort((a, b) => b.expiredDays - a.expiredDays);
      setLateTasks(late);
    } catch (error) {
      console.error('Failed to load late tasks:', error);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleAdd = () => {
    setIsAddModalOpen(true);
  };

  const handleAddEmployee = async (fullName: string, position: string, password: string) => {
    await employeeService.create(fullName, position, password);
    await loadEmployees();
  };

  const handleEdit = () => {
    if (selectedEmployee === null) {
      alert('Please select an employee to edit');
      return;
    }
    setIsEditModalOpen(true);
  };

  const handleEditEmployee = async (id: number, fullName: string, position: string) => {
    await employeeService.update(id, fullName, position);
    await loadEmployees();
  };

  const handleDelete = async () => {
    if (selectedEmployee === null) {
      alert('Please select an employee to delete');
      return;
    }
    
    if (window.confirm('Are you sure you want to delete this employee?')) {
      try {
        await employeeService.delete(selectedEmployee);
        setSelectedEmployee(null);
        await loadEmployees();
      } catch (error) {
        console.error('Failed to delete employee:', error);
        alert('Failed to delete employee');
      }
    }
  };

  const handleTasks = () => {
    if (selectedEmployee === null) {
      alert('Please select an employee to view tasks');
      return;
    }
    
    const employee = employees.find(emp => emp.id === selectedEmployee);
    if (employee) {
      navigate('/tasks', { 
        state: { 
          employeeId: employee.id, 
          employeeName: employee.fullName 
        } 
      });
    }
  };

  const handleReport = async () => {
    await loadLateTasks();
    setIsReportModalOpen(true);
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
        <h1>Employee Dashboard</h1>
        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <span style={{ color: '#666' }}>Welcome, {user?.fullName}</span>
          <button
            onClick={handleLogout}
            style={{
              padding: '8px 16px',
              backgroundColor: '#d32f2f',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
            }}
          >
            Logout
          </button>
        </div>
      </div>

      <div style={{ 
        display: 'flex', 
        gap: '20px', 
        marginBottom: '20px',
        flexWrap: 'wrap',
        alignItems: 'center'
      }}>
        <div style={{ display: 'flex', gap: '10px' }}>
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
            disabled={selectedEmployee === null}
            style={{
              padding: '10px 20px',
              backgroundColor: selectedEmployee === null ? '#ccc' : '#2196f3',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: selectedEmployee === null ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            disabled={selectedEmployee === null}
            style={{
              padding: '10px 20px',
              backgroundColor: selectedEmployee === null ? '#ccc' : '#f44336',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: selectedEmployee === null ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            Delete
          </button>
        </div>

        <div style={{ 
          width: '2px', 
          height: '40px', 
          backgroundColor: '#ddd' 
        }}></div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleTasks}
            disabled={selectedEmployee === null}
            style={{
              padding: '10px 20px',
              backgroundColor: selectedEmployee === null ? '#ccc' : '#ff9800',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: selectedEmployee === null ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            Tasks
          </button>
          <button
            onClick={handleReport}
            style={{
              padding: '10px 20px',
              backgroundColor: '#9c27b0',
              color: 'white',
              border: 'none',
              borderRadius: '4px',
              cursor: selectedEmployee === null ? 'not-allowed' : 'pointer',
              fontWeight: 'bold',
            }}
          >
            Report
          </button>
        </div>

        <div style={{ 
          width: '2px', 
          height: '40px', 
          backgroundColor: '#ddd' 
        }}></div>

        <div style={{ flex: 1, minWidth: '250px' }}>
          <input
            type="text"
            placeholder="Search by name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '14px',
              border: '1px solid #ccc',
              borderRadius: '4px',
            }}
          />
        </div>
      </div>

      <div style={{ 
        backgroundColor: 'white',
        border: '1px solid #ddd',
        borderRadius: '8px',
        overflow: 'hidden'
      }}>
        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>
            Loading employees...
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
                <th style={{ padding: '12px', textAlign: 'left', borderBottom: '2px solid #ddd' }}>Title</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>N of Tasks</th>
                <th style={{ padding: '12px', textAlign: 'center', borderBottom: '2px solid #ddd' }}>Completed %</th>
              </tr>
            </thead>
            <tbody>
              {filteredEmployees.length === 0 ? (
                <tr>
                  <td colSpan={5} style={{ padding: '40px', textAlign: 'center', color: '#999' }}>
                    No employees found
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee, index) => (
                  <tr
                    key={employee.id}
                    onClick={() => setSelectedEmployee(employee.id)}
                    style={{
                      backgroundColor: selectedEmployee === employee.id ? '#e3f2fd' : 'white',
                      cursor: 'pointer',
                      borderBottom: '1px solid #eee',
                    }}
                    onMouseEnter={(e) => {
                      if (selectedEmployee !== employee.id) {
                        e.currentTarget.style.backgroundColor = '#f9f9f9';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (selectedEmployee !== employee.id) {
                        e.currentTarget.style.backgroundColor = 'white';
                      }
                    }}
                  >
                    <td style={{ padding: '12px' }}>{index + 1}</td>
                    <td style={{ padding: '12px', fontWeight: 'bold' }}>{employee.fullName}</td>
                    <td style={{ padding: '12px' }}>{employee.position}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>{employee.taskCount}</td>
                    <td style={{ padding: '12px', textAlign: 'center' }}>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        backgroundColor: employee.completedPercentage >= 70 ? '#4caf50' : 
                                       employee.completedPercentage >= 40 ? '#ff9800' : '#f44336',
                        color: 'white',
                        fontWeight: 'bold',
                      }}>
                        {employee.completedPercentage}%
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>

      {selectedEmployee && (
        <div style={{ 
          marginTop: '20px', 
          padding: '10px', 
          backgroundColor: '#e3f2fd',
          borderRadius: '4px',
          fontSize: '14px'
        }}>
          Selected Employee ID: {selectedEmployee}
        </div>
      )}

      <AddEmployeeModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddEmployee}
      />

      <EditEmployeeModal
        isOpen={isEditModalOpen}
        employee={employees.find(emp => emp.id === selectedEmployee) || null}
        onClose={() => setIsEditModalOpen(false)}
        onSubmit={handleEditEmployee}
      />

      <LateTasksReportModal
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        lateTasks={lateTasks}
        formatDate={formatDate}
      />
    </div>
  );
};

export default DashboardPage;
