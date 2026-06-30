const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = 5000;

// Enable CORS so your frontend (on port 5173/3000) can communicate with this backend
app.use(cors());
// Enable parsing of JSON bodies in requests
app.use(express.json());

// API Endpoint to fetch LeetCode stats
app.post('/api/leetcode', async (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ error: 'Username is required' });
    }

    // The GraphQL query LeetCode expects to fetch solved problem counts
    const graphqlQuery = {
        query: `
            query userProblemsSolved($username: String!) {
                matchedUser(username: $username) {
                    submitStats {
                        acSubmissionNum {
                            difficulty
                            count
                        }
                    }
                }
            }
        `,
        variables: { username: username }
    };

    try {
        const response = await axios.post('https://leetcode.com/graphql', graphqlQuery, {
            headers: { 'Content-Type': 'application/json' }
        });

        const userData = response.data.data.matchedUser;

        if (!userData) {
            return res.status(404).json({ error: 'LeetCode user not found' });
        }

        // Extract the submission breakdown array
        const stats = userData.submitStats.acSubmissionNum;
        
        // Structure the response cleanly for our frontend
        res.json({
            username,
            all: stats.find(s => s.difficulty === 'All')?.count || 0,
            easy: stats.find(s => s.difficulty === 'Easy')?.count || 0,
            medium: stats.find(s => s.difficulty === 'Medium')?.count || 0,
            hard: stats.find(s => s.difficulty === 'Hard')?.count || 0,
        });

    } catch (error) {
        console.error('Error fetching data from LeetCode:', error.message);
        res.status(500).json({ error: 'Failed to fetch data from LeetCode API' });
    }
});

app.listen(PORT, () => {
    console.log(`LeetManager backend running smoothly on http://localhost:${PORT}`);
});