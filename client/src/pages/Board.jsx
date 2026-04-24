import { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import PriorityBadge from '../components/PriorityBadge';
import useSocket from '../hooks/useSocket';

const COLUMNS = [
  { id: 'todo', label: 'To Do', colour: 'border-gray-300', headerColour: 'bg-gray-100 text-gray-600' },
  { id: 'in_progress', label: 'In Progress', colour: 'border-blue-300', headerColour: 'bg-blue-50 text-blue-600' },
  { id: 'done', label: 'Done', colour: 'border-green-300', headerColour: 'bg-green-50 text-green-600' },
];

const Board = () => {
  const { user, isAdmin } = useAuth();

  const [columns, setColumns] = useState({
    todo: [],
    in_progress: [],
    done: []
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const socket = useSocket();

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');

      const buckets = { todo: [], in_progress: [], done: [] };

      response.data.forEach(task => {
        if (buckets[task.status]) buckets[task.status].push(task);
      });

      setColumns(buckets);
    } catch (err) {
      setError('Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!socket) return;

    const onCreated = (task) => {
      setColumns(prev => {
        const col = task.status || 'todo';

        // ✅ FIX: prevent duplicate insert
        if (prev[col].some(t => t.id === task.id)) return prev;
        if (!isAdmin && task.created_by !== user.id) return prev;

        return {
          ...prev,
          [col]: [task, ...prev[col]],
        };
      });
    };

    const onUpdated = (task) => {
      setColumns(prev => {
        const cleaned = {
          todo: prev.todo.filter(t => t.id !== task.id),
          in_progress: prev.in_progress.filter(t => t.id !== task.id),
          done: prev.done.filter(t => t.id !== task.id),
        };

        const targetCol = task.status || 'todo';

        return {
          ...cleaned,
          [targetCol]: [task, ...cleaned[targetCol]],
        };
      });
    };

    const onDeleted = ({ id }) => {
      setColumns(prev => ({
        todo: prev.todo.filter(t => t.id !== id),
        in_progress: prev.in_progress.filter(t => t.id !== id),
        done: prev.done.filter(t => t.id !== id),
      }));
    };

    socket.on('task:created', onCreated);
    socket.on('task:updated', onUpdated);
    socket.on('task:deleted', onDeleted);

    return () => {
      socket.off('task:created', onCreated);
      socket.off('task:updated', onUpdated);
      socket.off('task:deleted', onDeleted);
    };
  }, [socket]);

  const handleDragEnd = async (result) => {
    const { source, destination, draggableId } = result;

    if (!destination) return;

    if (
      source.droppableId === destination.droppableId &&
      source.index === destination.index
    ) return;

    const sourceCol = source.droppableId;
    const destinationCol = destination.droppableId;

    const task = columns[sourceCol].find(t => t.id === draggableId);
    if (!task) return;

    if (!isAdmin && task.created_by !== user.id) {
      setError("You can only move your own tasks.");
      return;
    }

    const originalColumns = { ...columns };

    const newColumns = { ...columns };

    newColumns[sourceCol] = columns[sourceCol].filter(t => t.id !== draggableId);

    const destTasks = [...columns[destinationCol]];

    destTasks.splice(destination.index, 0, {
      ...task,
      status: destinationCol
    });

    newColumns[destinationCol] = destTasks;

    setColumns(newColumns);
    setError('');

    try {
      await api.put(`/tasks/${draggableId}`, {
        status: destinationCol
      });
    } catch (err) {
      setColumns(originalColumns);
      setError('Failed to update task status. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <p className="text-gray-400 text-sm">Loading board...</p>
      </div>
    );
  }

  const totalTasks = Object.values(columns).flat().length;

  return (
    <div className="min-h-screen bg-gray-100">

      <div className="bg-white border-b px-6 py-4">
        <h1 className="text-xl font-bold">Kanban Board</h1>
        <p className="text-xs text-gray-400">
          {totalTasks} tasks · Drag cards to update status
        </p>
      </div>

      {error && (
        <div className="mx-6 mt-4 p-3 bg-red-50 text-red-600 rounded-lg text-sm">
          {error}
          <button onClick={() => setError('')} className="ml-3 underline text-xs">
            Dismiss
          </button>
        </div>
      )}

      <div className="p-6 overflow-x-auto">
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-5 min-w-[700px]">

            {COLUMNS.map(col => (
              <div key={col.id} className="flex-1 min-w-[220px]">

                <div className={`px-3 py-2 rounded-lg mb-3 ${col.headerColour}`}>
                  <span className="text-xs font-bold uppercase">
                    {col.label}
                  </span>
                </div>

                <Droppable droppableId={col.id}>
                  {(provided) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="min-h-[200px] p-2 bg-gray-200 rounded-xl"
                    >
                      {columns[col.id].map((task, index) => (
                        <Draggable
                          key={task.id}
                          draggableId={task.id}
                          index={index}
                        >
                          {(provided) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className="bg-white p-3 mb-2 rounded shadow"
                            >
                              <div className="flex justify-between">
                                <p>{task.title}</p>
                                <PriorityBadge priority={task.priority} />
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}

                      {provided.placeholder}
                    </div>
                  )}
                </Droppable>

              </div>
            ))}

          </div>
        </DragDropContext>
      </div>
    </div>
  );
};

export default Board;
