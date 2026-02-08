import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { useSaveProject, useRenameProject, useRemoveProject } from '../../hooks/useQueries';
import type { ProjectMetaDataView } from '../../backend';

interface SavedProjectsPanelProps {
  projects: ProjectMetaDataView[];
}

export default function SavedProjectsPanel({ projects }: SavedProjectsPanelProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');

  const saveProject = useSaveProject();
  const renameProject = useRenameProject();
  const removeProject = useRemoveProject();

  const handleCreateProject = async () => {
    if (!newProjectName.trim()) {
      toast.error('Please enter a project name');
      return;
    }

    try {
      const newProject: ProjectMetaDataView = {
        id: `project-${Date.now()}`,
        name: newProjectName.trim(),
        createdAt: BigInt(Date.now()),
        lastModified: BigInt(Date.now()),
      };
      
      await saveProject.mutateAsync(newProject);
      toast.success('Project created successfully');
      setNewProjectName('');
      setIsCreating(false);
    } catch (error) {
      toast.error('Failed to create project');
      console.error(error);
    }
  };

  const handleStartEdit = (project: ProjectMetaDataView) => {
    setEditingId(project.id);
    setEditName(project.name);
  };

  const handleSaveEdit = async (projectId: string) => {
    if (!editName.trim()) {
      toast.error('Project name cannot be empty');
      return;
    }

    try {
      await renameProject.mutateAsync({ projectId, newName: editName.trim() });
      toast.success('Project renamed successfully');
      setEditingId(null);
    } catch (error) {
      toast.error('Failed to rename project');
      console.error(error);
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditName('');
  };

  const handleDelete = async (projectId: string) => {
    if (!confirm('Are you sure you want to delete this project?')) {
      return;
    }

    try {
      await removeProject.mutateAsync(projectId);
      toast.success('Project deleted successfully');
    } catch (error) {
      toast.error('Failed to delete project');
      console.error(error);
    }
  };

  const formatDate = (timestamp: bigint) => {
    return new Date(Number(timestamp)).toLocaleDateString();
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm">Saved Projects</CardTitle>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsCreating(true)}
            disabled={isCreating}
          >
            <Plus className="w-4 h-4 mr-1" />
            New
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-64">
          <div className="space-y-2">
            {isCreating && (
              <div className="border border-border rounded-lg p-3 space-y-2">
                <Input
                  value={newProjectName}
                  onChange={(e) => setNewProjectName(e.target.value)}
                  placeholder="Project name"
                  onKeyDown={(e) => e.key === 'Enter' && handleCreateProject()}
                  autoFocus
                />
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleCreateProject}
                    disabled={saveProject.isPending}
                  >
                    <Save className="w-3 h-3 mr-1" />
                    Create
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setIsCreating(false);
                      setNewProjectName('');
                    }}
                  >
                    <X className="w-3 h-3 mr-1" />
                    Cancel
                  </Button>
                </div>
              </div>
            )}

            {projects.length === 0 && !isCreating ? (
              <div className="text-center text-muted-foreground py-8">
                <p className="text-sm">No saved projects yet</p>
                <p className="text-xs mt-1">Create your first project to get started</p>
              </div>
            ) : (
              projects.map((project) => (
                <div
                  key={project.id}
                  className="border border-border rounded-lg p-3 space-y-2"
                >
                  {editingId === project.id ? (
                    <>
                      <Input
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(project.id)}
                        autoFocus
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={() => handleSaveEdit(project.id)}
                          disabled={renameProject.isPending}
                        >
                          <Save className="w-3 h-3 mr-1" />
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancelEdit}
                        >
                          <X className="w-3 h-3 mr-1" />
                          Cancel
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{project.name}</p>
                          <p className="text-xs text-muted-foreground">
                            Created: {formatDate(project.createdAt)}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Modified: {formatDate(project.lastModified)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 ml-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() => handleStartEdit(project)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleDelete(project.id)}
                            disabled={removeProject.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
