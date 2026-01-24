import { useState, useRef } from 'react';
import { Upload, X, AlertCircle, CheckCircle } from 'lucide-react';
import { validateImageDimensions } from '@/lib/validation';

interface IconUploadProps {
  value: File | null;
  onChange: (file: File | null) => void;
  error?: string;
}

export function IconUpload({ value, onChange, error }: IconUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [validating, setValidating] = useState(false);
  const [dimensionError, setDimensionError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file type
    if (file.type !== 'image/png') {
      setDimensionError('Please upload a PNG file');
      onChange(null);
      return;
    }

    setValidating(true);
    setDimensionError(null);

    // Validate dimensions
    const result = await validateImageDimensions(file, 512, 512);
    setDimensions({ width: result.width, height: result.height });

    if (!result.valid) {
      setDimensionError(`Icon must be 512×512 pixels. Your image is ${result.width}×${result.height}`);
      setValidating(false);
      onChange(null);
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setPreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    onChange(file);
    setValidating(false);
  };

  const handleRemove = () => {
    setPreview(null);
    setDimensions(null);
    setDimensionError(null);
    onChange(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="input-label">App Icon</label>
      
      <div
        className={`relative border-2 border-dashed rounded-xl p-6 transition-all duration-200 ${
          error || dimensionError
            ? 'border-destructive bg-destructive/5'
            : preview
            ? 'border-primary bg-primary/5'
            : 'border-border hover:border-primary/50 hover:bg-accent/50'
        }`}
      >
        {preview ? (
          <div className="flex items-center gap-4">
            <div className="relative">
              <img
                src={preview}
                alt="App icon preview"
                className="w-20 h-20 rounded-xl object-cover shadow-md"
              />
              <button
                type="button"
                onClick={handleRemove}
                className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center shadow-md hover:scale-110 transition-transform"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-foreground">{value?.name}</p>
              <div className="flex items-center gap-2 mt-1">
                <CheckCircle className="w-4 h-4 text-primary" />
                <span className="text-xs text-primary">512×512 PNG</span>
              </div>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center gap-3 cursor-pointer">
            <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center">
              <Upload className="w-6 h-6 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-foreground">
                {validating ? 'Validating...' : 'Click to upload app icon'}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                PNG only, 512×512 pixels required
              </p>
            </div>
            <input
              ref={inputRef}
              type="file"
              accept="image/png"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>

      {(error || dimensionError) && (
        <div className="flex items-center gap-2 text-destructive text-sm">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>{error || dimensionError}</span>
        </div>
      )}

      <p className="input-hint">
        This icon will appear on the device home screen and in the Play Store listing.
      </p>
    </div>
  );
}
