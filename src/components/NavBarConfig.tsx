import { useState, useRef, useCallback } from 'react';
import { Plus, Trash2, GripVertical, Home, Search, User, Settings, ShoppingCart, Heart, Bell, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

const ICON_OPTIONS = [
  { name: 'Home', icon: Home },
  { name: 'Search', icon: Search },
  { name: 'User', icon: User },
  { name: 'Settings', icon: Settings },
  { name: 'Cart', icon: ShoppingCart },
  { name: 'Favorites', icon: Heart },
  { name: 'Notifications', icon: Bell },
  { name: 'Menu', icon: Menu },
] as const;

export interface NavButton {
  id: string;
  label: string;
  url: string;
  icon: string;
}

export type NavPosition = 'bottom' | 'side';

interface NavBarConfigProps {
  buttons: NavButton[];
  position: NavPosition;
  onButtonsChange: (buttons: NavButton[]) => void;
  onPositionChange: (position: NavPosition) => void;
  themeColor: string;
}

export function NavBarConfig({ buttons, position, onButtonsChange, onPositionChange, themeColor }: NavBarConfigProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const dragItem = useRef<number | null>(null);
  const dragOverItem = useRef<number | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const handleDragStart = useCallback((index: number) => {
    dragItem.current = index;
    setDragIndex(index);
  }, []);

  const handleDragEnter = useCallback((index: number) => {
    dragOverItem.current = index;
  }, []);

  const handleDragEnd = useCallback(() => {
    if (dragItem.current !== null && dragOverItem.current !== null && dragItem.current !== dragOverItem.current) {
      const reordered = [...buttons];
      const [removed] = reordered.splice(dragItem.current, 1);
      reordered.splice(dragOverItem.current, 0, removed);
      onButtonsChange(reordered);
    }
    dragItem.current = null;
    dragOverItem.current = null;
    setDragIndex(null);
  }, [buttons, onButtonsChange]);

  const addButton = () => {
    if (buttons.length >= 5) return;
    const newButton: NavButton = {
      id: crypto.randomUUID(),
      label: '',
      url: '',
      icon: 'Home',
    };
    onButtonsChange([...buttons, newButton]);
    setExpandedId(newButton.id);
  };

  const removeButton = (id: string) => {
    onButtonsChange(buttons.filter(b => b.id !== id));
    if (expandedId === id) setExpandedId(null);
  };

  const updateButton = (id: string, field: keyof NavButton, value: string) => {
    onButtonsChange(buttons.map(b => b.id === id ? { ...b, [field]: value } : b));
  };

  const getIconComponent = (iconName: string) => {
    return ICON_OPTIONS.find(o => o.name === iconName)?.icon || Home;
  };

  return (
    <div className="space-y-4">
      {/* Position toggle */}
      <div>
        <label className="input-label mb-2 block">Navigation Position</label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => onPositionChange('bottom')}
            className={cn(
              "flex-1 flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all text-xs font-medium",
              position === 'bottom'
                ? "border-primary bg-primary/5 text-primary"
                : "border-border bg-background text-muted-foreground hover:border-primary/40"
            )}
          >
            <div className="w-10 h-7 border-2 rounded relative" style={{ borderColor: position === 'bottom' ? themeColor : undefined }}>
              <div className="absolute bottom-0 left-0 right-0 h-1.5 rounded-b-sm" style={{ backgroundColor: position === 'bottom' ? themeColor : 'hsl(var(--muted-foreground))' }} />
            </div>
            Bottom Bar
          </button>
          <button
            type="button"
            onClick={() => onPositionChange('side')}
            className={cn(
              "flex-1 flex flex-col items-center gap-1.5 p-3 rounded-lg border-2 transition-all text-xs font-medium",
              position === 'side'
                ? "border-primary bg-primary/5 text-primary"
                : "border-border bg-background text-muted-foreground hover:border-primary/40"
            )}
          >
            <div className="w-10 h-7 border-2 rounded relative" style={{ borderColor: position === 'side' ? themeColor : undefined }}>
              <div className="absolute top-0 left-0 bottom-0 w-1.5 rounded-l-sm" style={{ backgroundColor: position === 'side' ? themeColor : 'hsl(var(--muted-foreground))' }} />
            </div>
            Side Drawer
          </button>
        </div>
      </div>

      {/* Button list */}
      <div className="space-y-2">
        <label className="input-label block">Navigation Buttons ({buttons.length}/5)</label>
        
        {buttons.map((btn, i) => {
          const IconComp = getIconComponent(btn.icon);
          const isExpanded = expandedId === btn.id;

          return (
            <div
              key={btn.id}
              className={cn(
                "border border-border rounded-lg overflow-hidden transition-opacity",
                dragIndex === i && "opacity-40"
              )}
              draggable
              onDragStart={() => handleDragStart(i)}
              onDragEnter={() => handleDragEnter(i)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => e.preventDefault()}
            >
              <div
                className="flex items-center gap-2 p-2.5 cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => setExpandedId(isExpanded ? null : btn.id)}
              >
                <GripVertical className="w-3.5 h-3.5 text-muted-foreground cursor-grab active:cursor-grabbing" />
                <div className="w-6 h-6 rounded flex items-center justify-center" style={{ backgroundColor: `${themeColor}20` }}>
                  <IconComp className="w-3.5 h-3.5" style={{ color: themeColor }} />
                </div>
                <span className="text-sm font-medium text-foreground flex-1 truncate">
                  {btn.label || 'Untitled'}
                </span>
                <button
                  type="button"
                  onClick={(e) => { e.stopPropagation(); removeButton(btn.id); }}
                  className="p-1 rounded hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>

              {isExpanded && (
                <div className="px-3 pb-3 space-y-3 border-t border-border pt-3">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Label</label>
                    <Input
                      value={btn.label}
                      onChange={(e) => updateButton(btn.id, 'label', e.target.value)}
                      placeholder="e.g. Home"
                      className="h-8 text-sm"
                      maxLength={12}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Page URL</label>
                    <Input
                      value={btn.url}
                      onChange={(e) => updateButton(btn.id, 'url', e.target.value)}
                      placeholder="e.g. /about or https://..."
                      className="h-8 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Icon</label>
                    <div className="flex flex-wrap gap-1.5">
                      {ICON_OPTIONS.map(({ name, icon: Icon }) => (
                        <button
                          key={name}
                          type="button"
                          onClick={() => updateButton(btn.id, 'icon', name)}
                          className={cn(
                            "w-8 h-8 rounded-md flex items-center justify-center transition-all border",
                            btn.icon === name
                              ? "border-primary bg-primary/10"
                              : "border-transparent hover:bg-muted"
                          )}
                          title={name}
                        >
                          <Icon className="w-4 h-4" style={{ color: btn.icon === name ? themeColor : undefined }} />
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {buttons.length < 5 && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={addButton}
            className="w-full border-dashed"
          >
            <Plus className="w-4 h-4" />
            Add Navigation Button
          </Button>
        )}
      </div>

      <p className="input-hint">
        Add up to 5 navigation buttons. Users will tap these to navigate between pages in your app.
      </p>
    </div>
  );
}
