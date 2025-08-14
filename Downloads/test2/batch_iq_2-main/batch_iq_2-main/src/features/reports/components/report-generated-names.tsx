import { NextResponse } from "next/server";
import { BlobServiceClient } from '@azure/storage-blob';

export async function GET(){
    try {
        const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING!;
        const containerName = 'reportsgenerated';

        const blobServiceClient = BlobServiceClient.fromConnectionString(connectionString);
        const containerClient = blobServiceClient.getContainerClient(containerName);

        const blobs: string[] = [];
        for await (const blob of containerClient.listBlobsFlat()){
            blobs.push(blob.name);
        }

        return NextResponse.json({blobs})

    } catch (err: any){
        return NextResponse.json({error: err.message}, {status: 500})
    }
}