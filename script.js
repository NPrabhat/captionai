// REPLACE THIS with your NEW Groq API key
const GROQ_API_KEY = window.GROQ_API_KEY || "";

let dailyCount = parseInt(localStorage.getItem('captionCount') || '0');
let lastDate = localStorage.getItem('lastDate') || new Date().toDateString();

// Reset count if new day
if (lastDate !== new Date().toDateString()) {
    dailyCount = 0;
    localStorage.setItem('lastDate', new Date().toDateString());
}

document.getElementById('generateBtn').addEventListener('click', async () => {
    // Check daily limit
    if (dailyCount >= 3) {
        alert('Free limit reached! Buy premium for unlimited captions ₹99/month');
        return;
    }
    
    const topic = document.getElementById('postTopic').value;
    const vibe = document.getElementById('vibe').value;
    const hinglish = document.getElementById('hinglish').checked;
    
    if (!topic) {
        alert('Please describe your post!');
        return;
    }
    
    document.getElementById('loading').style.display = 'block';
    document.getElementById('result').style.display = 'none';
    
    try {
        const prompt = `You are a viral Indian Instagram caption writer. 
Post topic: ${topic}
Style: ${vibe}
${hinglish ? 'Use Hinglish (Hindi + English mix)' : 'Use English'}

Generate 1 perfect Instagram caption with:
- Hook line that stops scrolling
- 2-3 lines of caption
- 3-5 relevant emojis
- End with call-to-action

Make it sound natural, not robotic. Sound like a real Indian person talks.`;

        let caption;

        // Check if running locally or on live site
        if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
            // LOCAL: Use direct API call with key from config.js
            const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${GROQ_API_KEY}`,
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    model: 'llama-3.1-8b-instant',
                    messages: [{ role: 'user', content: prompt }],
                    temperature: 0.9,
                    max_tokens: 200
                })
            });
            const data = await response.json();
            caption = data.choices[0].message.content;
        } else {
            // LIVE SITE: Use serverless function
            const response = await fetch('/api/groq', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ prompt })
            });
            
            const data = await response.json();
            
            if (data.error) {
                throw new Error(data.error);
            }
            
            caption = data.caption;
        }
        
        document.getElementById('caption').textContent = caption;
        document.getElementById('loading').style.display = 'none';
        document.getElementById('result').style.display = 'block';
        
        // Update count
        dailyCount++;
        localStorage.setItem('captionCount', dailyCount);
        
    } catch (error) {
        console.error('Error:', error);
        alert('Error generating caption! Please try again.');
        document.getElementById('loading').style.display = 'none';
    }
});

document.getElementById('copyBtn').addEventListener('click', () => {
    const caption = document.getElementById('caption').textContent;
    navigator.clipboard.writeText(caption);
    alert('Caption copied! 🎉');
});

document.getElementById('payBtn').addEventListener('click', () => {
    alert('Payment setup coming next! For now share your UPI ID');
});