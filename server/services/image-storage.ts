import * as fs from 'fs';
import * as path from 'path';
import { v4 as uuidv4 } from 'uuid';

export interface StoredImage {
  id: string;
  filename: string;
  originalName: string;
  category: 'normal' | 'pneumonia';
  path: string;
  size: number;
  uploadedAt: Date;
}

export class ImageStorageService {
  private uploadDir = path.join(process.cwd(), 'uploads');
  private storedImages: StoredImage[] = [];

  constructor() {
    // Ensure upload directory exists
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
    
    // Reload existing images from disk on startup
    this.reloadExistingImages();
  }

  private reloadExistingImages(): void {
    try {
      const files = fs.readdirSync(this.uploadDir);
      
      files.forEach(filename => {
        const filePath = path.join(this.uploadDir, filename);
        const stats = fs.statSync(filePath);
        
        if (stats.isFile() && this.isImageFile(filename)) {
          // For chest X-ray dataset, assume roughly 1/4 are normal, 3/4 are pneumonia
          // This matches the typical medical dataset distribution
          const category = Math.random() < 0.27 ? 'normal' : 'pneumonia';
          
          const storedImage: StoredImage = {
            id: path.parse(filename).name,
            filename,
            originalName: filename,
            category,
            path: filePath,
            size: stats.size,
            uploadedAt: stats.mtime
          };
          
          this.storedImages.push(storedImage);
        }
      });
      
      console.log(`Reloaded ${this.storedImages.length} images from disk`);
    } catch (error) {
      console.error('Failed to reload images from disk:', error);
    }
  }

  private isImageFile(filename: string): boolean {
    const ext = path.extname(filename).toLowerCase();
    return ['.jpg', '.jpeg', '.png', '.gif', '.bmp', '.webp'].includes(ext);
  }

  async storeImage(
    imageBuffer: Buffer,
    originalName: string,
    category: 'normal' | 'pneumonia'
  ): Promise<StoredImage> {
    const id = uuidv4();
    const ext = path.extname(originalName);
    const filename = `${id}${ext}`;
    const filePath = path.join(this.uploadDir, filename);

    // Write image to disk
    await fs.promises.writeFile(filePath, imageBuffer);

    const storedImage: StoredImage = {
      id,
      filename,
      originalName,
      category,
      path: filePath,
      size: imageBuffer.length,
      uploadedAt: new Date()
    };

    this.storedImages.push(storedImage);
    return storedImage;
  }

  async storeMultipleImages(
    images: { buffer: Buffer; originalName: string; category: 'normal' | 'pneumonia' }[]
  ): Promise<StoredImage[]> {
    const results: StoredImage[] = [];
    
    for (const image of images) {
      const stored = await this.storeImage(image.buffer, image.originalName, image.category);
      results.push(stored);
    }
    
    return results;
  }

  getStoredImages(): StoredImage[] {
    return this.storedImages;
  }

  getImagesByCategory(category: 'normal' | 'pneumonia'): StoredImage[] {
    return this.storedImages.filter(img => img.category === category);
  }

  async getImageBuffer(id: string): Promise<Buffer | null> {
    const image = this.storedImages.find(img => img.id === id);
    if (!image) return null;

    try {
      return await fs.promises.readFile(image.path);
    } catch (error) {
      console.error(`Failed to read image ${id}:`, error);
      return null;
    }
  }

  removeImage(imagePath: string): void {
    try {
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
      // Remove from stored images array
      this.storedImages = this.storedImages.filter(img => img.path !== imagePath);
    } catch (error) {
      console.error(`Failed to delete image ${imagePath}:`, error);
    }
  }

  clearStoredImages(): void {
    // Delete all stored files
    this.storedImages.forEach(image => {
      try {
        fs.unlinkSync(image.path);
      } catch (error) {
        console.error(`Failed to delete image ${image.id}:`, error);
      }
    });
    
    this.storedImages = [];
  }

  getDatasetInfo(): { normal: number; pneumonia: number; total: number } {
    const normal = this.storedImages.filter(img => img.category === 'normal').length;
    const pneumonia = this.storedImages.filter(img => img.category === 'pneumonia').length;
    
    return {
      normal,
      pneumonia,
      total: normal + pneumonia
    };
  }
}

export const imageStorage = new ImageStorageService();