export default async function useEndpoint(content = `{ "approvals": []}`) {
  try {
    
    const testData = {
      fileName: 'test-file',
      content,
      type: 'json'
    };
    
    
    const response = await fetch('/api/create-file', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });
    
    const result = await response.json();
    
    if (result.file?.dataUrl) {
      const link = document.createElement('a');
      link.href = result.file.dataUrl;
      link.download = result.file.downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
    
    const filesResponse = await fetch('/api/files');
    const files = await filesResponse.json();
    
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}