type Three = readonly [string, string, string];
type Choices = readonly [prompt: string, answer: string, distractor: string, distractor: string];
type PictureChoices = readonly [prompt: string, answerIndex: number, labels: Three];
type Binary = readonly [prompt: string, answer: boolean, pictureDescription: string];

export type ExamQuestions = {
  scenes?: {
    people: string;
    listeningWords: string;
    colours: string;
    reading: string;
    story: Three;
    speaking: string;
  };
  people: readonly Choices[];
  listeningWords: readonly Choices[];
  listeningPictures: readonly PictureChoices[];
  colours: readonly Choices[];
  pictureStatements: readonly Binary[];
  sceneStatements: readonly Binary[];
  spelling: readonly (readonly [letters: string, word: string])[];
  passage: { title: string; text: string; bank: readonly string[]; words: readonly Three[] };
  story: readonly Choices[];
};

export const examQuestions: readonly ExamQuestions[] = [
  {
    people: [
      ["What is the name of the girl who is running?", "Pat", "Jill", "Lucy"],
      ["What is the name of the boy on the bench?", "Mark", "Hugo", "Kim"],
      ["What is the name of the boy wearing headphones?", "Hugo", "Kim", "Mark"],
      ["What is the name of the girl with the racket?", "Jill", "Lucy", "Alice"],
      ["What is the name of the girl flying a kite?", "Lucy", "Pat", "Jill"],
    ],
    listeningWords: [
      ["Which friend can the robot phone?", "Sue", "May", "Jill"],
      ["How many words can the robot say?", "20", "12", "22"],
      ["What is the name of the boy’s cousin?", "Tom", "Sam", "Tim"],
      ["How many games can the robot play?", "7", "6", "11"],
      ["What is the cat’s name?", "Happy", "Funny", "Lucky"],
    ],
    listeningPictures: [
      ["What is Dad doing?", 2, ["Playing a guitar", "Watching TV", "Listening to the radio"]],
      ["Which is Anna’s sister?", 0, ["Girl with blue shoes", "Girl with pink shoes", "Girl with yellow shoes"]],
      ["What is in Sam’s school bag?", 1, ["Crayons", "A tablet", "A ruler"]],
      ["Where are Grandpa’s glasses?", 2, ["In the car", "On the table", "On the armchair"]],
      ["What is May drawing?", 1, ["A monkey", "A bear", "A giraffe"]],
    ],
    colours: [
      ["What colour is the cake next to the apple?", "Blue", "Green", "Purple"],
      ["What colour is the cake on the poster?", "Purple", "Blue", "Red"],
      ["What colour is the cake next to the bird?", "Red", "Orange", "Blue"],
      ["What colour is the cake between the egg boxes?", "Green", "Red", "Orange"],
      ["What colour is the cake on the apron?", "Orange", "Purple", "Green"],
    ],
    pictureStatements: [
      ["These are rulers.", true, "Three rulers"],
      ["This is a pie.", true, "A pie"],
      ["This is a bed.", false, "A bath"],
      ["These are boards.", false, "Books"],
      ["This is a mouth.", true, "An open mouth"],
    ],
    sceneStatements: [
      ["The mother has got some drinks.", true, "A woman at the open door is carrying drinks."],
      ["One person is holding a camera.", true, "A man by the table is holding a camera."],
      ["You can see a doll on the table.", false, "The doll is under the table."],
      ["There is a tiger in the painting.", false, "The painting shows a white bear."],
      ["The door is closed.", false, "The door behind the woman is open."],
    ],
    spelling: [
      ["s · k · s · o · c", "socks"],
      ["s · o · b · t · o", "boots"],
      ["h · r · t · i · s", "shirt"],
      ["s · r · s · d · e", "dress"],
      ["e · o · s · r · u · s · r · t", "trousers"],
    ],
    passage: {
      title: "Mary’s ducks",
      text: "There are lots of animals on Mary’s {0}. There are some chickens, and ducks and a {1}. Mary likes the ducks. The ducks are brown and white and they have big orange {2}. Mary gives the ducks {3} in the morning. In the day, the ducks swim in the {4}. At night they sleep under the two big {5}.",
      bank: ["farm", "trees", "songs", "water", "feet", "pencil", "bread", "goat"],
      words: [["goat", "pencil", "water"], ["feet", "trees", "songs"], ["bread", "pencil", "trees"], ["water", "bread", "goat"], ["trees", "feet", "songs"]],
    },
    story: [
      ["Who is angry?", "The man in the red car", "The man in the green car", "The driver of the yellow car"],
      ["Who is riding a bike?", "A girl", "A boy", "A man"],
      ["What is the boy holding?", "A school bag", "A bike", "A helmet"],
      ["What colour is the boy’s bike?", "Yellow", "Red", "Green"],
      ["Where are the children riding now?", "In the park", "On the road", "At school"],
    ],
  },
  {
    people: [
      ["What is the name of the girl drawing a picture?", "Grace", "Alice", "Kim"],
      ["What is the name of the boy at the toy box?", "Ben", "Mark", "Nick"],
      ["What is the name of the boy wearing a baseball cap?", "Nick", "Hugo", "Ben"],
      ["What is the name of the girl standing next to the teacher?", "Alice", "Kim", "Grace"],
      ["What is the name of the boy writing on the board?", "Mark", "Nick", "Ben"],
    ],
    listeningWords: [
      ["What is the name of the girl’s sister?", "Lucy", "Alice", "Grace"],
      ["How old is the girl’s sister?", "9", "8", "10"],
      ["What is the name of the girl’s school?", "Home School", "Park School", "Hill School"],
      ["What is the name of the girl’s street?", "Fish Street", "Flower Street", "Park Street"],
      ["How many cousins has the girl got?", "11", "7", "12"],
    ],
    listeningPictures: [
      ["Where is May’s tablet?", 1, ["In the bedroom", "In the kitchen", "In the living room"]],
      ["Which sport is Bill playing?", 0, ["Football", "Basketball", "Badminton"]],
      ["What food does Pat want for dinner?", 1, ["Sausage and potatoes", "Chicken and rice", "A burger and chips"]],
      ["What is in the picture in the boy’s book?", 2, ["Flowers", "A horse", "A monster"]],
      ["Where is Dan now?", 2, ["At the playground", "At the zoo", "On a train"]],
    ],
    colours: [
      ["What colour is the boat the boy is holding?", "Brown", "Green", "Blue"],
      ["What colour is the boat next to the girl who is pointing?", "Yellow", "Blue", "Orange"],
      ["What colour is the boat next to the ball?", "Orange", "Yellow", "Brown"],
      ["What colour is the boat under the chair?", "Green", "Brown", "Yellow"],
      ["What colour is the big ship?", "Blue", "Orange", "Green"],
    ],
    pictureStatements: [
      ["This is a robot.", false, "A doll"],
      ["This is a bike.", true, "A bike"],
      ["These are kiwis.", false, "Two kites"],
      ["This is a watch.", true, "A wristwatch"],
      ["These are cars.", false, "Two motorbikes"],
    ],
    sceneStatements: [
      ["The walls in the classroom are green.", true, "The classroom has green walls."],
      ["The cupboard is under the clock.", true, "The wall clock hangs above the cupboard."],
      ["The girl has got a red pencil on her desk.", true, "A red pencil is on the middle desk in front of the girl."],
      ["You can see two posters on the wall.", false, "One poster is visible, to the left of the board."],
      ["One of the boys is writing on the board.", false, "Both boys are sitting at their desks."],
    ],
    spelling: [
      ["r · i · h · a", "hair"],
      ["c · a · f · e", "face"],
      ["e · t · e · f", "feet"],
      ["n · h · d · a", "hand"],
      ["t · o · h · u · m", "mouth"],
    ],
    passage: {
      title: "Tom’s kitchen",
      text: "Tom has a big kitchen in his {0}. Tom’s family sit on {1} and eat their food. Tom likes eating {2} and chips, and his sister likes drinking {3}. Tom has some eggs for breakfast and then he goes to {4}. There are some beautiful {5} from the garden on the kitchen table.",
      bank: ["house", "alphabet", "chairs", "tail", "flowers", "sausages", "school", "lemonade"],
      words: [["chairs", "flowers", "school"], ["sausages", "chairs", "tail"], ["lemonade", "sausages", "alphabet"], ["school", "lemonade", "tail"], ["flowers", "chairs", "sausages"]],
    },
    story: [
      ["How many children are there?", "Two", "Three", "Four"],
      ["Which animal is jumping on the sand?", "The dog", "The bird", "The cat"],
      ["Who is pointing?", "Mum", "Dad", "The girl"],
      ["Who is giving the children ice creams?", "Dad", "Mum", "The boy"],
      ["Where is the dog now?", "In the sea", "Under the chair", "On the sand"],
    ],
  },
  {
    people: [
      ["What is the name of the woman buying flowers?", "Pat", "Anna", "Lucy"],
      ["What is the name of the man carrying a box of fruit?", "Sam", "Pat", "Dan"],
      ["What is the name of the girl in purple trousers?", "Anna", "Lucy", "Pat"],
      ["What is the name of the girl in the yellow shirt?", "Lucy", "Anna", "Pat"],
      ["What is the name of the man with the walking stick?", "Tom", "Dan", "Sam"],
    ],
    listeningWords: [
      ["How many children are in Matt’s class?", "19", "9", "20"],
      ["How many pictures are on the wall?", "14", "4", "15"],
      ["What is the name of Matt’s monster?", "Grace", "Lucy", "Alice"],
      ["How many eyes has Matt’s monster got?", "12", "2", "20"],
      ["Who has got a jellyfish monster in his picture?", "Bill", "Matt", "Ben"],
    ],
    listeningPictures: [
      ["What does Alex want from the clothes shop?", 2, ["Shorts", "A jacket", "A cap"]],
      ["Where is Kim’s tablet?", 0, ["On a shelf", "On the kitchen counter", "On a cupboard"]],
      ["What is Ben’s favourite food?", 2, ["Sausages", "Fish", "Meatballs"]],
      ["Which animal is May’s new pet?", 1, ["A dog", "A goat", "A cat"]],
      ["What is in Dan’s school bag?", 2, ["Crayons, a ruler and an eraser", "Crayons and a ruler", "A ruler and an eraser"]],
    ],
    colours: [
      ["What colour is the bear in the picture on the wall?", "Blue", "Red", "Green"],
      ["What colour is the bear-shaped clock?", "Red", "Yellow", "Brown"],
      ["What colour is the big bear next to the bed?", "Yellow", "Green", "Blue"],
      ["What colour is the bear on the chair?", "Green", "Blue", "Brown"],
      ["What colour is the bear on the girl’s dress?", "Brown", "Yellow", "Red"],
    ],
    pictureStatements: [
      ["These are burgers.", true, "Two burgers"],
      ["This is a piano.", false, "An electric guitar"],
      ["These are crayons.", false, "Two drawings on sheets of paper"],
      ["This is a ship.", false, "A blue sofa"],
      ["This is a tomato.", true, "A tomato"],
    ],
    sceneStatements: [
      ["One of the elephants is in the water.", true, "The smaller elephant is standing in the water."],
      ["A snake is sleeping under a tree.", true, "A red and white snake is curled up under a tree."],
      ["Two people are wearing shorts.", true, "Both people in the picture are wearing shorts."],
      ["You can see five ducks.", false, "Two ducks are at the water’s edge."],
      ["The crocodile’s mouth is closed.", false, "The crocodile’s mouth is open."],
    ],
    spelling: [
      ["o · s · k · c", "sock"],
      ["r · e · d · s · s", "dress"],
      ["t · h · s · i · r", "shirt"],
      ["s · n · a · e · j", "jeans"],
      ["t · a · e · c · k · j", "jacket"],
    ],
    passage: {
      title: "A school",
      text: "Eva goes to school by {0}. She likes her school because it has a big {1}. She plays {2} there with her friends. Mrs Rice is their {3}. Eva loves her. In Eva’s classroom, there is a {4} and a big window. There are lots of {5} and a board on the wall. Mrs Rice writes numbers and words on it.",
      bank: ["bus", "door", "football", "teacher", "bread", "playground", "glasses", "posters"],
      words: [["playground", "door", "teacher"], ["football", "bread", "glasses"], ["teacher", "playground", "door"], ["door", "teacher", "bread"], ["posters", "glasses", "teachers"]],
    },
    story: [
      ["What colour are the flowers?", "Purple", "Pink", "Yellow"],
      ["What is the girl holding?", "A birthday cake", "A present", "A tray of drinks"],
      ["Who is singing?", "The boy", "The girl", "Dad"],
      ["Who is Dad smiling at?", "Mum", "The boy", "The girl"],
      ["What has Mum got?", "A bag", "A cake", "A drink"],
    ],
  },
];
