import { Comment, ForumUser, Post } from "@/types/forum";

export const mockUsers: ForumUser[] = [
  {
    _id: "1",
    first_name: "Sarah",
    last_name: "Green",
    profile_picture:
      "https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
  },
  {
    _id: "2",
    first_name: "Mike",
    last_name: "Plant",
    profile_picture:
      "https://images.pexels.com/photos/220453/pexels-photo-220453.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
  },
  {
    _id: "3",
    first_name: "Emma",
    last_name: "Bloom",
    profile_picture:
      "https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150&h=150&fit=crop",
  },
];

export const mockPosts: Post[] = [
  {
    _id: "1",
    title: "Help! My Monstera Deliciosa leaves are yellowing",
    content:
      "I've had my Monstera for about 6 months now, and recently I've noticed that several leaves are turning yellow. I water it once a week and it gets indirect sunlight. Any ideas what might be causing this?",
    author_id: "1",
    image_urls: [
      "https://images.pexels.com/photos/6208086/pexels-photo-6208086.jpeg?auto=compress&cs=tinysrgb&w=800",
    ],
    plant_name: "Monstera Deliciosa",
    tags: ["help", "monstera", "yellowing", "care"],
    created_at: "2024-12-20T10:30:00Z",
    updated_at: "2024-12-20T10:30:00Z",
    upvote_count: 15,
    downvote_count: 2,
    comment_count: 8,
  },
  {
    _id: "2",
    title: "My fiddle leaf fig finally grew a new leaf! 🎉",
    content:
      "After 3 months of careful watering and proper lighting, my fiddle leaf fig has finally blessed me with a new leaf. I'm so excited! Here's what I did to encourage growth...",
    author_id: "2",
    image_urls: [
      "https://images.pexels.com/photos/6208087/pexels-photo-6208087.jpeg?auto=compress&cs=tinysrgb&w=800",
    ],
    plant_name: "Fiddle Leaf Fig",
    tags: ["success", "growth", "fiddle-leaf-fig", "progress"],
    created_at: "2024-12-19T15:45:00Z",
    updated_at: "2024-12-19T15:45:00Z",
    upvote_count: 32,
    downvote_count: 0,
    comment_count: 12,
  },
  {
    _id: "3",
    title: "Best low-light plants for a home office?",
    content:
      "I work from home and would love to add some greenery to my office space. The room doesn't get much natural light. What are your favorite low-light plants that can thrive in an office environment?",
    author_id: "3",
    image_urls: [
      "https://images.pexels.com/photos/6208088/pexels-photo-6208088.jpeg?auto=compress&cs=tinysrgb&w=800",
    ],
    plant_name: "Various",
    tags: ["recommendation", "low-light", "office", "beginner"],
    created_at: "2024-12-18T09:20:00Z",
    updated_at: "2024-12-18T09:20:00Z",
    upvote_count: 24,
    downvote_count: 1,
    comment_count: 18,
  },
  {
    _id: "4",
    title: "Snake plant propagation success!",
    content:
      "Finally got my snake plant cuttings to root! It took about 6 weeks in water before I saw any root development. Now they're ready to be planted in soil. Here's my step-by-step process...",
    author_id: "1",
    image_urls: [
      "https://images.pexels.com/photos/6208089/pexels-photo-6208089.jpeg?auto=compress&cs=tinysrgb&w=800",
    ],
    plant_name: "Snake Plant",
    tags: ["propagation", "snake-plant", "success", "tutorial"],
    created_at: "2024-12-17T14:10:00Z",
    updated_at: "2024-12-17T14:10:00Z",
    upvote_count: 28,
    downvote_count: 2,
    comment_count: 15,
  },
  {
    _id: "5",
    title: "Is this spider plant ready to be repotted?",
    content:
      "My spider plant has been in the same pot for over a year now and I'm seeing roots coming out of the drainage holes. The plant also seems a bit crowded. Should I repot it now or wait until spring?",
    author_id: "2",
    image_urls: [
      "https://images.pexels.com/photos/6208090/pexels-photo-6208090.jpeg?auto=compress&cs=tinysrgb&w=800",
    ],
    plant_name: "Spider Plant",
    tags: ["help", "repotting", "spider-plant", "advice"],
    created_at: "2024-12-16T11:30:00Z",
    updated_at: "2024-12-16T11:30:00Z",
    upvote_count: 19,
    downvote_count: 1,
    comment_count: 10,
  },
];

export const mockComments: Comment[] = [
  {
    _id: "1",
    post_id: "1",
    author_id: "2",
    content:
      "This looks like overwatering to me. Try letting the soil dry out completely between waterings. Monsteras prefer to be slightly dry rather than too wet.",
    created_at: "2024-12-20T11:15:00Z",
    updated_at: "2024-12-20T11:15:00Z",
    upvote_count: 8,
    downvote_count: 0,
  },
  {
    _id: "2",
    post_id: "1",
    author_id: "3",
    content:
      "I agree with Mike! Also check if your pot has proper drainage holes. Standing water can cause root rot which leads to yellowing leaves.",
    created_at: "2024-12-20T12:30:00Z",
    updated_at: "2024-12-20T12:30:00Z",
    upvote_count: 5,
    downvote_count: 0,
  },
  {
    _id: "3",
    post_id: "2",
    author_id: "1",
    content:
      "Congratulations! That's such an exciting milestone. Your care routine sounds perfect - consistency is key with fiddle leaf figs.",
    created_at: "2024-12-19T16:20:00Z",
    updated_at: "2024-12-19T16:20:00Z",
    upvote_count: 12,
    downvote_count: 0,
  },
  {
    _id: "4",
    post_id: "3",
    author_id: "2",
    content:
      "ZZ plants, pothos, and snake plants are my go-to recommendations for low light offices. They're practically indestructible!",
    created_at: "2024-12-18T10:45:00Z",
    updated_at: "2024-12-18T10:45:00Z",
    upvote_count: 15,
    downvote_count: 1,
  },
];

// Generate additional mock posts for infinite scroll
export const generateMorePosts = (
  startIndex: number,
  count: number
): Post[] => {
  const additionalPosts: Post[] = [];
  const plantNames = [
    "Peace Lily",
    "Rubber Plant",
    "Boston Fern",
    "Aloe Vera",
    "Jade Plant",
    "Philodendron",
    "Dracaena",
    "Calathea",
    "Succulent Mix",
    "Bamboo Palm",
  ];
  const titles = [
    "New growth on my {plant}! 🌱",
    "Help needed: {plant} leaves turning brown",
    "Propagation success with {plant}",
    "Best care tips for {plant}?",
    "My {plant} collection is growing!",
    "Repotting my {plant} - before and after",
    "Why is my {plant} not thriving?",
    "Amazing flowers on my {plant}!",
    "{plant} care guide for beginners",
    "Pest problem on my {plant} - advice needed",
  ];

  for (let i = 0; i < count; i++) {
    const plantName = plantNames[Math.floor(Math.random() * plantNames.length)];
    const title = titles[Math.floor(Math.random() * titles.length)].replace(
      "{plant}",
      plantName
    );
    const authorId =
      mockUsers[Math.floor(Math.random() * mockUsers.length)]._id;
    const daysAgo = Math.floor(Math.random() * 30) + 1;
    const createdAt = new Date(
      Date.now() - daysAgo * 24 * 60 * 60 * 1000
    ).toISOString();

    additionalPosts.push({
      _id: `generated-${startIndex + i}`,
      title,
      content: `This is a generated post about ${plantName}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.`,
      author_id: authorId,
      image_urls: [
        `https://images.pexels.com/photos/${6208086 + (i % 10)}/pexels-photo-${
          6208086 + (i % 10)
        }.jpeg?auto=compress&cs=tinysrgb&w=800`,
      ],
      plant_name: plantName,
      tags: ["care", "help", "beginner"],
      created_at: createdAt,
      updated_at: createdAt,
      upvote_count: Math.floor(Math.random() * 50),
      downvote_count: Math.floor(Math.random() * 5),
      comment_count: Math.floor(Math.random() * 20),
    });
  }

  return additionalPosts;
};

export const getUserById = (id: string): ForumUser | undefined => {
  return mockUsers.find((user) => user._id === id);
};

export const getCommentsByPostId = (postId: string): Comment[] => {
  return mockComments.filter((comment) => comment.post_id === postId);
};