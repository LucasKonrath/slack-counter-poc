
const axios = require('axios').create({
  baseURL: 'https://slack.com/api',
  headers: {
    'Content-Type': 'application/x-www-form-urlencoded',
  },
});

const readline = require('readline').createInterface({
  input: process.stdin,
  output: process.stdout,
});

const getUsername = (question) => {
  return new Promise((resolve) => {
    readline.question(question, (answer) => {
      resolve(answer);
    });
  });
};

const main = async () => {
  const token = await getUsername('Enter your Slack token: ');
  const channel = await getUsername('Enter the channel ID: ');
  const username = await getUsername('Enter the username to search for: ');

  console.log('Searching for messages...');

  let messageCount = 0;
  let nextCursor = null;
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  const oldest = sevenDaysAgo.getTime() / 1000;

  try {
    do {
      const response = await axios.get('conversations.history', {
        params: {
          channel,
          oldest,
          cursor: nextCursor,
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.data.ok) {
        throw new Error(response.data.error);
      }

      const messages = response.data.messages;
      for (const message of messages) {
        if (message.user_profile?.name === username) {
          messageCount++;
        }
      }

      nextCursor = response.data.response_metadata?.next_cursor;
    } while (nextCursor);

    console.log(`Found ${messageCount} messages from ${username} in the last 7 days.`);
  } catch (error) {
    console.error('Error fetching messages:', error.message);
  } finally {
    readline.close();
  }
};

main();
