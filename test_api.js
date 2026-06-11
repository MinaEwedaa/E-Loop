const axios = require('axios');

async function testApi() {
    try {
        // A minimal valid base64 image (a 1x1 transparent pixel)
        const base64Image = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
        
        console.log("Testing API...");
        const response = await axios.post('http://localhost:3000/api/scan', {
            image: base64Image
        });
        
        console.log("Response:", response.data);
    } catch (error) {
        console.error("Error:", error.response ? error.response.data : error.message);
    }
}

testApi();
