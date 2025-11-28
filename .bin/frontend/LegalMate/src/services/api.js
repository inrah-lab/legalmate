const API_URL = 'https://api.legalmate.com'; // Replace with actual API endpoint

export const fetchDocumentTypes = async () => {
    try {
        const response = await fetch(`${API_URL}/document-types`);
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        const data = await response.json();
        return data;
    } catch (error) {
        console.error('Error fetching document types:', error);
        throw error;
    }
};

// Additional API functions can be added here as needed.