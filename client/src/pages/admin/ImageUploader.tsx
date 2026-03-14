import { useCallback, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import API from '@/api/axiosConfig';
import { getErrorMessage } from '@/lib/utils';

interface ImageUploaderProps {
    onUploadSuccess: (url: string) => void;
}

const ImageUploader = ({ onUploadSuccess }: ImageUploaderProps) => {
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const onDrop = useCallback(async (acceptedFiles: File[]) => {
        const file = acceptedFiles[0];
        if (!file) return;

        setUploading(true);
        setError(null);
        
        const formData = new FormData();
        formData.append('image', file);

        try {
            const { data } = await API.post('/uploads', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setPreview(data.imageUrl);
            onUploadSuccess(data.imageUrl);
        } catch (err) {
            setError(getErrorMessage(err) || 'Upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    }, [onUploadSuccess]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: { 'image/*': ['.jpeg', '.png', '.jpg'] },
        maxFiles: 1,
    });

    return (
        <div>
            <div 
                {...getRootProps()}
                className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors 
                ${isDragActive ? 'border-pink-500 bg-pink-50/50' : 'border-slate-300 hover:border-pink-400'}`}
            >
                <input {...getInputProps()} />
                {uploading ? (
                    <div className="flex flex-col items-center justify-center">
                        <Loader2 className="h-12 w-12 animate-spin text-pink-500"/>
                        <p className="mt-4 text-muted-foreground">Uploading...</p>
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center">
                        <UploadCloud className="h-12 w-12 text-slate-400"/>
                        <p className="mt-4 font-semibold">
                            {isDragActive ? "Drop the image here..." : "Drag & drop an image here, or click to select"}
                        </p>
                        <p className="text-xs text-muted-foreground">PNG, JPG, JPEG up to 10MB</p>
                    </div>
                )}
            </div>
            {error && <p className="text-sm text-destructive mt-2 flex items-center gap-2"><AlertCircle className="h-4 w-4"/> {error}</p>}
            {preview && !error && (
                <div className="mt-4 border rounded-lg p-2 flex items-center gap-4 bg-green-50/50">
                    <img src={preview} alt="Upload preview" className="w-20 h-20 object-cover rounded-md" />
                    <div className="text-sm text-green-700 font-medium flex items-center gap-2">
                       <CheckCircle className="h-5 w-5"/> Image uploaded successfully.
                    </div>
                </div>
            )}
        </div>
    );
};

export default ImageUploader;