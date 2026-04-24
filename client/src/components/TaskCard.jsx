import PriorityBadge from './PriorityBadge';

const statusColours = {
  todo:        'bg-gray-100 text-gray-600',
  in_progress: 'bg-blue-100 text-blue-600',
  done:        'bg-green-100 text-green-600',
};

const statusLabels = {
  todo:        'To Do',
  in_progress: 'In Progress',
  done:        'Done',
};

const TaskCard = ({ task, onDelete, onStatusChange, currentUserId, isAdmin }) => {
  const canModify = isAdmin || task.created_by === currentUserId;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 flex flex-col gap-3">

      {/* Top row — title + priority badge */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-0.5">
          <h3 className="font-semibold text-gray-800 text-sm leading-snug">{task.title}</h3>
          {/* Creator name — admin only */}
          {isAdmin && task.creator_name && (
            <p className="text-xs text-blue-400">↳ {task.creator_name}</p>
          )}
        </div>
        <PriorityBadge priority={task.priority} />
      </div>

      {/* Description */}
      {task.description && (
        <p className="text-xs text-gray-500 leading-relaxed">{task.description}</p>
      )}

      {/* Bottom row — status selector + delete */}
      <div className="flex items-center justify-between mt-1">
        {canModify ? (
          <select
            value={task.status}
            onChange={(e) => onStatusChange(task.id, e.target.value)}
            className={`text-xs font-medium px-2 py-1 rounded-lg border-0 cursor-pointer ${statusColours[task.status]}`}
          >
            <option value="todo">To Do</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
        ) : (
          <span className={`text-xs font-medium px-2 py-1 rounded-lg ${statusColours[task.status]}`}>
            {statusLabels[task.status]}
          </span>
        )}

        {canModify && (
          <button
            onClick={() => onDelete(task.id)}
            className="text-xs text-red-400 hover:text-red-600 transition-colors"
          >
            Delete
          </button>
        )}
      </div>
    </div>
  );
};

export default TaskCard;