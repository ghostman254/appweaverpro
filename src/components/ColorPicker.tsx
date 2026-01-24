import { useState } from 'react';
import { Pipette } from 'lucide-react';

interface ColorPickerProps {
  value: string;
  onChange: (color: string) => void;
}

const PRESET_COLORS = [
  '#22C55E', // Green (primary)
  '#3B82F6', // Blue
  '#8B5CF6', // Purple
  '#F59E0B', // Amber
  '#EF4444', // Red
  '#EC4899', // Pink
  '#06B6D4', // Cyan
  '#10B981', // Emerald
  '#6366F1', // Indigo
  '#F97316', // Orange
  '#84CC16', // Lime
  '#14B8A6', // Teal
];

export function ColorPicker({ value, onChange }: ColorPickerProps) {
  const [customColor, setCustomColor] = useState(value);

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const color = e.target.value;
    setCustomColor(color);
    onChange(color);
  };

  return (
    <div className="space-y-2">
      <label className="input-label">Theme Color</label>
      
      <div className="space-y-4">
        {/* Preset colors */}
        <div className="flex flex-wrap gap-2">
          {PRESET_COLORS.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => {
                onChange(color);
                setCustomColor(color);
              }}
              className={`w-9 h-9 rounded-lg shadow-sm transition-all duration-200 hover:scale-110 ${
                value === color
                  ? 'ring-2 ring-offset-2 ring-foreground scale-110'
                  : ''
              }`}
              style={{ backgroundColor: color }}
              title={color}
            />
          ))}
        </div>

        {/* Custom color picker */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <input
              type="color"
              value={customColor}
              onChange={handleCustomColorChange}
              className="sr-only"
              id="custom-color"
            />
            <label
              htmlFor="custom-color"
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border bg-card cursor-pointer hover:bg-accent transition-colors"
            >
              <div
                className="w-5 h-5 rounded-md shadow-sm"
                style={{ backgroundColor: customColor }}
              />
              <Pipette className="w-4 h-4 text-muted-foreground" />
              <span className="text-sm">Custom</span>
            </label>
          </div>
          
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-muted">
            <span className="text-sm font-mono text-muted-foreground uppercase">
              {value}
            </span>
          </div>
        </div>
      </div>

      <p className="input-hint">
        This color will be used for the splash screen and status bar.
      </p>
    </div>
  );
}
