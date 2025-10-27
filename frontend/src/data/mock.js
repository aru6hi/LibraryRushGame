// Mock data for library book subjects
export const BOOK_SUBJECTS = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'History',
  'Geography', 'Literature', 'Philosophy', 'Psychology', 'Computer Science',
  'Economics', 'Art', 'Music', 'Engineering', 'Medicine',
  'Law', 'Astronomy', 'Anthropology', 'Linguistics', 'Architecture'
];

// Generate random book list
export const generateShoppingList = (count = 5) => {
  const shuffled = [...BOOK_SUBJECTS].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
};

// Book colors for 3D visualization (spine colors)
export const ITEM_COLORS = {
  'Mathematics': '#4169E1',
  'Physics': '#1E90FF',
  'Chemistry': '#32CD32',
  'Biology': '#228B22',
  'History': '#8B4513',
  'Geography': '#4682B4',
  'Literature': '#9370DB',
  'Philosophy': '#800080',
  'Psychology': '#FF69B4',
  'Computer Science': '#00CED1',
  'Economics': '#FFD700',
  'Art': '#FF6347',
  'Music': '#FF1493',
  'Engineering': '#696969',
  'Medicine': '#DC143C',
  'Law': '#2F4F4F',
  'Astronomy': '#191970',
  'Anthropology': '#CD853F',
  'Linguistics': '#DDA0DD',
  'Architecture': '#708090'
};

export const GAME_CONFIG = {
  TIME_LIMIT: 90,
  POINTS_PER_ITEM: 100,
  STORE_SIZE: 40,
  AISLE_COUNT: 4
};