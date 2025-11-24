// Fetch countries data from REST Countries API
fetch('https://restcountries.com/v3.1/lang/english')
    .then(response => {
        // Check if the response is successful
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return response.json();
    })
    .then(data => {
        // Log the data to console
        console.log('Countries Data:', data);
        console.log(`Total countries: ${data.length}`);
    })
    .catch(error => {
        console.error('Error fetching countries:', error);
    });
