// ES module compatibility plugin for esbuild
export const dirnamePlugin = {
  name: 'dirname-plugin',
  setup(build) {
    build.onLoad({ filter: /\.(ts|js)$/ }, async (args) => {
      const fs = await import('fs');
      const path = await import('path');
      
      let contents = await fs.promises.readFile(args.path, 'utf8');
      
      // Replace __dirname with ES module compatible version
      contents = contents.replace(
        /\b__dirname\b/g,
        'import.meta.dirname || (()=>{const{fileURLToPath}=await import("url");const{dirname}=await import("path");return dirname(fileURLToPath(import.meta.url))})()'
      );
      
      // Replace __filename with ES module compatible version
      contents = contents.replace(
        /\b__filename\b/g,
        'import.meta.filename || (()=>{const{fileURLToPath}=await import("url");return fileURLToPath(import.meta.url)})()'
      );
      
      return {
        contents,
        loader: path.extname(args.path).slice(1)
      };
    });
  }
};