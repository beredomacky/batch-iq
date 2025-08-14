import * as XLSX from 'xlsx';

type Reading = {
  ItemProcessId: number;
  ScenarioId: number;
  ScenarioName: string;
  ProcessDate: Date;
  ItemId: number;
  ItemType: string;
  PrdData: string;
  StgData: string;
  Variances: number;
  Flagged: boolean;
};

type WorkItem = {
  ItemProcessId: number;
  ScenarioId: number;
  ScenarioName: string;
  ProcessDate: Date;
  ItemId: string;
  ItemType: string;
  PrdData: number;
  StgData: number;
  Variances: number;
  Flagged: boolean;
};

type WallTime = {
  ItemId: number;
  ScenarioId: number;
  Application: string;
  PRDWallTime: number;
  STGWallTime: number;
  Difference: number;
};

type BatchLuw = {
  ItemId: number;
  ScenarioId: number;
  Application: string;
  PRDTotal: number;
  STGTotal: number;
  Difference: number;
};

export async function readFromExcel(filename: string): Promise<{
  readings: Reading[];
  workItems: WorkItem[];
  wallTime: WallTime[];
  batchLuw: BatchLuw[];
}> {
  // Directly fetch the Excel file from the Azure Blob Storage URL
  const url = `https://wheckersblob.blob.core.windows.net/reportsgenerated/${filename}.xlsx`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Failed to fetch file from blob storage: ${response.statusText}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  const workbook = XLSX.read(buffer, { type: 'buffer' });

  // Meter Reading sheet
  const readingsSheet = workbook.Sheets['Meter Readings Uploaded'];
  const readingsData = XLSX.utils.sheet_to_json(readingsSheet) as any[];
  const readings: Reading[] = readingsData.map((row) => ({
    ItemProcessId: Number(row['ItemProcessId']),
    ScenarioId: Number(row['ScenarioId']),
    ScenarioName: String(row['ScenarioName']),
    ProcessDate: new Date(row['ProcessDate']),
    ItemId: Number(row['ItemId']),
    ItemType: String(row['ItemType']),
    PrdData: String(row['PrdData']),
    StgData: String(row['StgData']),
    Variances: Number(row['Variances']),
    Flagged: row['Flagged'] == "Yes"
  }));

  // Workitems sheet
  const workItemsSheet = workbook.Sheets['Work Items Count'];
  const workItemsData = XLSX.utils.sheet_to_json(workItemsSheet) as any[];
  const workItems: WorkItem[] = workItemsData.map((row) => {
    return {
      ItemProcessId: Number(row['ItemProcessId']),
      ScenarioId: Number(row['ScenarioId']),
      ScenarioName: String(row['ScenarioName']),
      ProcessDate: new Date(row['ProcessDate']),
      ItemId: String(row['ItemId']),
      ItemType: String(row['ItemType']),
      PrdData: Number(row['PrdData']),
      StgData: Number(row['StgData']),
      Variances: Number(row['Variances']),
      Flagged: row['Flagged'] == "Yes"
    };
  });

  // Batch Performance sheet (WallTime and BatchLUW derived from same sheet)
  const batchSheet = workbook.Sheets['Batch Performance'];
  const batchData = XLSX.utils.sheet_to_json(batchSheet) as any[];

  const wallTime: WallTime[] = batchData.map((row) => ({
    ItemId: Number(row['ItemId']),
    ScenarioId: Number(row['ScenarioId']),
    Application: String(row['Application']),
    PRDWallTime: Number(row['PRDWalltime']),
    STGWallTime: Number(row['STGWalltime']),
    Difference: Number(row['WalltimeDiffMinutes'])
  }));

  const batchLuw: BatchLuw[] = batchData.map((row) => ({
    ItemId: Number(row['ItemId']),
    ScenarioId: Number(row['ScenarioId']),
    Application: String(row['Application']),
    PRDTotal: Number(row['PRDTotalLUW']),
    STGTotal: Number(row['STGTotalLUW']),
    Difference: Number(row['TotalLUWDiffCount'])
  }));

  console.log(wallTime);
  console.log(batchLuw);

  return {
    readings,
    workItems,
    wallTime,
    batchLuw
  };
}

// API handler
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const filename = searchParams.get('file');

  if (!filename) {
    return new Response(JSON.stringify({ error: 'Missing "file" parameter' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' }
    });
  }

  try {
    const { readings, workItems, wallTime, batchLuw } = await readFromExcel(filename);

    return new Response(
      JSON.stringify({ readings, workItems, wallTime, batchLuw }),
      {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  } catch (error: any) {
    return new Response(JSON.stringify({ error: error.message }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}
