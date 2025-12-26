import React, { useState, useCallback } from 'react';
import { Upload, FileText, X, Camera, Check, AlertCircle } from 'lucide-react';
import { expenseService } from '../services/expenseService';

interface ReceiptUploadProps {
  expenseId?: number;
  onUploadSuccess?: (receiptPath: string) => void;
  onUploadError?: (error: string) => void;
  existingReceipt?: string;
  className?: string;
}

const ReceiptUpload: React.FC<ReceiptUploadProps> = ({
  expenseId,
  onUploadSuccess,
  onUploadError,
  existingReceipt,
  className = ''
}) => {
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(existingReceipt || null);

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    console.log('Starting file upload:', { 
      fileName: file.name, 
      fileSize: file.size, 
      fileType: file.type,
      expenseId 
    });

    // Validate file type
    if (!file.type.startsWith('image/')) {
      const error = 'Please upload an image file (PNG, JPG, etc.)';
      console.error('File validation error:', error);
      onUploadError?.(error);
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      const error = 'File size must be less than 5MB';
      console.error('File size error:', error);
      onUploadError?.(error);
      return;
    }

    try {
      setUploading(true);
      
      // Create preview immediately
      const preview = URL.createObjectURL(file);
      setPreviewUrl(preview);
      console.log('Preview created:', preview);

      let receiptPath = '';
      
      if (expenseId) {
        console.log('Uploading receipt for expense ID:', expenseId);
        // Upload receipt for existing expense
        receiptPath = await expenseService.uploadReceipt(expenseId, file);
        console.log('Upload successful, receipt path:', receiptPath);
      } else {
        console.log('No expense ID provided, storing file temporarily');
        // Store file for new expense - keep preview URL
        receiptPath = preview;
      }

      setUploadSuccess(true);
      onUploadSuccess?.(receiptPath);
      console.log('Upload process completed successfully');
      
      // Reset success state after 3 seconds
      setTimeout(() => setUploadSuccess(false), 3000);
      
    } catch (error) {
      console.error('Receipt upload error:', error);
      onUploadError?.(`Failed to upload receipt: ${error instanceof Error ? error.message : 'Unknown error'}`);
      // Don't remove preview on upload error - user can retry
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    console.log('Files dropped:', files);
    if (files.length > 0 && files[0].type.startsWith('image/')) {
      handleFileUpload(files[0]);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);
  }, []);

  const removeReceipt = () => {
    setPreviewUrl(null);
    setUploadSuccess(false);
    if (previewUrl && previewUrl.startsWith('blob:')) {
      URL.revokeObjectURL(previewUrl);
    }
  };

  if (previewUrl) {
    return (
      <div className={`relative inline-block ${className}`}>
        <div className="relative group">
          <img
            src={previewUrl}
            alt="Receipt"
            className="w-8 h-8 object-cover rounded border border-gray-300 hover:border-blue-400 transition-colors cursor-pointer"
            onClick={() => window.open(previewUrl, '_blank')}
          />
          
          {uploadSuccess && (
            <div className="absolute -top-1 -right-1 bg-green-500 text-white rounded-full p-0.5">
              <Check className="w-2 h-2" />
            </div>
          )}
          
          <button
            onClick={removeReceipt}
            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
            title="Remove receipt"
          >
            <X className="w-2 h-2" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <div
        className={`
          relative border border-dashed rounded p-1 text-center cursor-pointer transition-all duration-200
          ${dragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 hover:border-gray-400'}
          ${uploading ? 'opacity-50 cursor-not-allowed' : ''}
          w-8 h-8 flex items-center justify-center
        `}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        title="Upload receipt"
      >
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
              console.log('File selected via input:', file);
              handleFileUpload(file);
            }
          }}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={uploading}
        />
        
        {uploading ? (
          <div className="animate-spin rounded-full h-4 w-4 border-b border-blue-500"></div>
        ) : (
          dragOver ? (
            <Camera className="h-4 w-4 text-blue-500" />
          ) : (
            <Upload className="h-4 w-4 text-gray-400" />
          )
        )}
      </div>
    </div>
  );
};

export default ReceiptUpload;
