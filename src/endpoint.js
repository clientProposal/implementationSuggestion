export default async function testEndpoint(content = `{ "approvals": []}`) {
  try {
    console.log('Testing endpoint with download...');
    
    const testData = {
      fileName: 'test-file',
      content,
      type: 'json'
    };
    
    console.log('Sending:', testData);
    
    const response = await fetch('/api/create-file', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData),
    });
    
    const result = await response.json();
    console.log('Response:', result);
    
    if (result.file?.dataUrl) {
      const link = document.createElement('a');
      link.href = result.file.dataUrl;
      link.download = result.file.downloadName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      console.log('Download triggered!');
    }
    
    const filesResponse = await fetch('/api/files');
    const files = await filesResponse.json();
    console.log('All files:', files);
    
    
  } catch (error) {
    console.error('Test failed:', error);
  }
}