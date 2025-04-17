
async function seedData() 
{
  // Optional: wipe old data

  const sampleArtworks = [
    {
      name: 'Starry Night',
      description: 'A famous painting by Vincent van Gogh.',
      artist: 'Vincent van Gogh',
      imageURL: 'https://example.com/starry-night.jpg',
      offers: [
        { userName: 'Alice', emailAddress: 'alice@example.com', price: 100 },
        { userName: 'Bob', emailAddress: 'bob@example.com', price: 150 }
      ]
    },
    {
      name: 'Mona Lisa',
      description: 'A portrait by Leonardo da Vinci.',
      artist: 'Leonardo da Vinci',
      imageURL: 'https://example.com/mona-lisa.jpg',
      offers: []
    }
  ];

  await ArtWork.insertMany(sampleArtworks);
  console.log('Test data inserted!');
  mongoose.connection.close();
}

async function emptyDB() 
{
  await ArtWork.deleteMany();
}