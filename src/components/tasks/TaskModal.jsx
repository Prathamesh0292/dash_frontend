import { Modal } from '../common/Modal';
import { TaskForm } from './TaskForm';

export function TaskModal({ isOpen, task = null, onClose, onSubmit, submitting = false }) {
  const isEditing = Boolean(task?.id);

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Create New Task'}
      subtitle={
        isEditing
          ? 'Update task details, status, priority, or due date.'
          : 'Add a new task to your workspace.'
      }
      size="lg"
    >
      {/* Key ensures form state resets when switching between tasks */}
      <TaskForm
        key={task?.id ?? 'new'}
        initialTask={task}
        onSubmit={onSubmit}
        onCancel={onClose}
        submitting={submitting}
      />
    </Modal>
  );
}
