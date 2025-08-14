// import fs from 'fs/promises';
// import path from 'path';
import { NextResponse } from "next/server";
import { BlobServiceClient } from '@azure/storage-blob';

// export async function getFilenamesFromFolder(
//   folderPath: string
// ): Promise<string[]> {
//   try {
//     const files = await fs.readdir(folderPath);
//     return files;
//   } catch (error) {
//     console.error('Error reading directory:', error);
//     return [];
//   }
// }

// Usage example in an API route:

// export async function GET() {
//   const folderPath = path.resolve(process.env.NEXT_PUBLIC_REPORTS_PATH);
//   const generatedReportData = await getFilenamesFromFolder(folderPath);

//   return new Response(JSON.stringify({ generatedReportData }), {
//     headers: { 'Content-Type': 'application/json' }
//   });
// }

export async function GET(){
    try {
      const connectionString = process.env.NEXT_PUBLIC_AZURE_STORAGE_CONNECTION_STRING!;
      const containerName = 'reportsgenerated';

      const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
      const containerClient = blobServiceClient.getContainerClient(containerName);

      const blobs: string[] = [];
      for await (const blob of containerClient.listBlobsFlat()) {
        blobs.push(blob.name);
      }

      return NextResponse.json(blobs);}
    catch (err: any){
        return NextResponse.json({error: err.message}, {status: 500})
    }
}
