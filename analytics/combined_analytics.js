#!/usr/bin/env node
const fs = require('fs');
const { initializeApp, deleteApp } = require('firebase/app');
const { getDatabase, ref, get } = require('firebase/database');

// Array of random names for new user IDs
const randomNames = [
  'Aaron',
  'Abby',
  'Abigail',
  'Adam',
  'Adelaide',
  'Adeline',
  'Adrian',
  'Adriana',
  'Agatha',
  'Agnes',
  'Alan',
  'Albert',
  'Alejandra',
  'Alex',
  'Alexa',
  'Alexandra',
  'Alexis',
  'Alfreda',
  'Alicia',
  'Alina',
  'Allison',
  'Alma',
  'Altagracia',
  'Amanda',
  'Amber',
  'Amelia',
  'Amparo',
  'Amy',
  'Ana',
  'Anastasia',
  'Andrea',
  'Andrew',
  'Angela',
  'Angelica',
  'Angelina',
  'Anita',
  'Ann',
  'Anna',
  'Anne',
  'Annette',
  'Annie',
  'Antoinette',
  'Antonia',
  'Araceli',
  'Arlene',
  'Arline',
  'Ashley',
  'Audrey',
  'Aurelia',
  'Aurora',
  'Austin',
  'Autumn',
  'Bailey',
  'Barbara',
  'Beatrice',
  'Belinda',
  'Benjamin',
  'Bertha',
  'Bessie',
  'Beth',
  'Betty',
  'Beverly',
  'Blake',
  'Blanche',
  'Bonnie',
  'Brandon',
  'Brenda',
  'Bridget',
  'Brittany',
  'Brooke',
  'Bruce',
  'Camille',
  'Candace',
  'Candice',
  'Carla',
  'Carl',
  'Carmen',
  'Carol',
  'Caroline',
  'Carolyn',
  'Carrie',
  'Casey',
  'Cassandra',
  'Catherine',
  'Cathy',
  'Cecilia',
  'Cecile',
  'Celia',
  'Charles',
  'Charlene',
  'Charlotte',
  'Cheryl',
  'Christopher',
  'Christina',
  'Christine',
  'Cindy',
  'Claire',
  'Clara',
  'Claudia',
  'Cody',
  'Cole',
  'Colin',
  'Colleen',
  'Conner',
  'Connie',
  'Constance',
  'Cora',
  'Courtney',
  'Crystal',
  'Curtis',
  'Cynthia',
  'Daisy',
  'Dakota',
  'Dana',
  'Danielle',
  'Darlene',
  'Dawn',
  'Debbie',
  'Deborah',
  'Debra',
  'Delores',
  'Dennis',
  'Denise',
  'Diana',
  'Diane',
  'Dianne',
  'Dolores',
  'Donald',
  'Donna',
  'Dora',
  'Doris',
  'Dorothy',
  'Douglas',
  'Drew',
  'Dylan',
  'Edith',
  'Edna',
  'Edward',
  'Eileen',
  'Elaine',
  'Elisa',
  'Elizabeth',
  'Ella',
  'Hani1',
  'Ellis',
  'Elsie',
  'Emily',
  'Emma',
  'Emery',
  'Enid',
  'Erica',
  'Erika',
  'Erin',
  'Esther',
  'Ethel',
  'Eugene',
  'Eva',
  'Evelyn',
  'Faith',
  'Fannie',
  'Faye',
  'Felicia',
  'Felix',
  'Finley',
  'Fiona',
  'Florence',
  'Frances',
  'Francine',
  'Frank',
  'Frankie',
  'Fred',
  'Gabriel',
  'Gabrielle',
  'Gail',
  'Gary',
  'Gayle',
  'Genevieve',
  'George',
  'Georgia',
  'Gerald',
  'Geraldine',
  'Gertrude',
  'Gina',
  'Gladys',
  'Glenn',
  'Gloria',
  'Grace',
  'Gray',
  'Gregory',
  'Gwendolyn',
  'Hannah',
  'Harold',
  'Hani0',
  'Harriet',
  'Hazel',
  'Heather',
  'Helen',
  'Helena',
  'Henry',
  'Henrietta',
  'Hilda',
  'Holly',
  'Howard',
  'Ida',
  'Ilene',
  'Indigo',
  'Irene',
  'Irma',
  'Isabel',
  'Isabella',
  'Jack',
  'Jackie',
  'Jacqueline',
  'Jacob',
  'James',
  'Jane',
  'Janet',
  'Janice',
  'Jason',
  'Jean',
  'Jeanette',
  'Jeanne',
  'Jeannette',
  'Jeffrey',
  'Jennifer',
  'Jenny',
  'Jeremy',
  'Jessica',
  'Jessie',
  'Jill',
  'Joan',
  'Joann',
  'Joanne',
  'Jodi',
  'Jody',
  'John',
  'Jonathan',
  'Jordan',
  'Jose',
  'Joseph',
  'Josephine',
  'Joshua',
  'Joy',
  'Joyce',
  'Juan',
  'Juanita',
  'Judith',
  'Judy',
  'Julia',
  'Julie',
  'June',
  'Justin',
  'Kai',
  'Karen',
  'Katherine',
  'Kathleen',
  'Kathryn',
  'Kathy',
  'Katie',
  'Kay',
  'Keith',
  'Kelly',
  'Kenneth',
  'Kevin',
  'Kim',
  'Kimberly',
  'Kristen',
  'Kristin',
  'Kristina',
  'Kristine',
  'Kyle',
  'Lane',
  'Larry',
  'Laura',
  'Lauren',
  'Laurie',
  'Lawrence',
  'Leah',
  'Lee',
  'Leigh',
  'Lena',
  'Lenora',
  'Leslie',
  'Lillian',
  'Lillie',
  'Linda',
  'Lindsay',
  'Lindsey',
  'Lisa',
  'Lois',
  'Loretta',
  'Lori',
  'Lorraine',
  'Louis',
  'Louise',
  'Lucas',
  'Lucille',
  'Luis',
  'Luke',
  'Lucy',
  'Lydia',
  'Lynn',
  'Lynne',
  'Mabel',
  'Madeline',
  'Mae',
  'Marcia',
  'Margaret',
  'Margarita',
  'Margie',
  'Maria',
  'Marian',
  'Marie',
  'Marilyn',
  'Marion',
  'Marjorie',
  'Marlene',
  'Mark',
  'Martha',
  'Mary',
  'Maryann',
  'Mason',
  'Mattie',
  'Maureen',
  'Maxine',
  'Megan',
  'Melanie',
  'Melinda',
  'Melissa',
  'Michael',
  'Michelle',
  'Millie',
  'Minnie',
  'Miriam',
  'Molly',
  'Monica',
  'Morgan',
  'Myra',
  'Myrna',
  'Nancy',
  'Natalie',
  'Natasha',
  'Nathan',
  'Nellie',
  'Nicholas',
  'Nicole',
  'Nina',
  'Noah',
  'Norma',
  'Nova',
  'Oliver',
  'Owen',
  'Pamela',
  'Patricia',
  'Patty',
  'Patrick',
  'Paul',
  'Paula',
  'Pauline',
  'Pearl',
  'Peggy',
  'Penny',
  'Peter',
  'Philip',
  'Phoenix',
  'Phyllis',
  'Parker',
  'Quinn',
  'Rachel',
  'Ralph',
  'Randy',
  'Raymond',
  'Rebecca',
  'Regina',
  'Renee',
  'Rhonda',
  'Richard',
  'Rita',
  'River',
  'Robert',
  'Roberta',
  'Robin',
  'Roger',
  'Ronald',
  'Rosa',
  'Rose',
  'Rosemary',
  'Roxanne',
  'Roy',
  'Ruby',
  'Ruth',
  'Ryan',
  'Sage',
  'Sally',
  'Samantha',
  'Samuel',
  'Sandra',
  'F-emulator-3',
  'Sarah',
  'Scott',
  'Sean',
  'Shannon',
  'Sharon',
  'Sheila',
  'Shelley',
  'Sherry',
  'Shirley',
  'Skyler',
  'Sonia',
  'Stacy',
  'Stella',
  'Stephanie',
  'Stephen',
  'Steven',
  'Sue',
  'Susan',
  'Suzanne',
  'Sylvia',
  'Tammy',
  'Tara',
  'Tatum',
  'Taylor',
  'Teresa',
  'Terri',
  'Terry',
  'Thelma',
  'Theresa',
  'Thomas',
  'Timothy',
  'Tina',
  'Toni',
  'Tonya',
  'Tracy',
  'Tyler',
  'Uma',
  'Valerie',
  'Vale',
  'Vanessa',
  'Vera',
  'Vicki',
  'Vickie',
  'Victoria',
  'Viola',
  'Violet',
  'Virginia',
  'Vivian',
  'Wanda',
  'Walter',
  'Wayne',
  'Wendy',
  'Wilma',
  'William',
  'Willow',
  'Wren',
  'Xander',
  'Ximena',
  'Yara',
  'Yolanda',
  'Yuki',
  'Yvonne',
  'Zachary',
  'Zion',
  'Zoe',
];

// Known mappings from games data
const knownMappings = {
  KUwh5lvr: 'Casey',
  Tcehyf4r: 'Finley',
  XE49Rnc7: 'Tatum',
  mM27IqQW: 'Taylor',
  rfUTZKxV: 'Frankie',
  sGLOZfmc: 'Gray',
  IJVqQNbx: 'Aziz',
  '9U5urGyV': 'F-emulator',
  F4zzYg9M: 'Uma',
  iE4PSzqp: 'Ellis',
  GHXGOUMG: 'Minnie',
  U60AMgeg: 'Tonya',
  YMuRKsZi: 'Norma',
  aBA4RLYW: 'Henry',
  u8HqcTjQ: 'Gladys',
  hyWJ8Py5: 'Judith',
  tKvRqaPr: 'Lindsay',
  A6XxxaC4: 'Martha',
  lNodpOzA: 'Autumn',
  gDrDkTXP: 'Susan',
  j7pqsXp7: 'Indigo',
  x3XNgK4S: 'Lois',
  U0DmWNJn: 'Margaret',
  D2XBuf94: 'Hani0',
  iUe65lwh: 'Carmen',
  oOrnSu1w: 'Pauline',
  rVLzCg2j: 'Jordan',
  wZZ6c0TQ: 'Jeanne',
  U4t3t33Z: 'Ida',
  N6PrXnF2: 'Lenora',
  VvmCVhOE: 'Hani1',
  kThGVWBw: 'Aurora',
  nWGShkF7: 'Altagracia',
  '46yQMvnA': 'Carmen1',
  // New mappings from usage reports
  '0Dblzw': 'Alan',
  '4bzuWW': 'Heather',
  ArXRA5: 'Danielle',
  B7MeqM: 'Scott',
  PkU36Q: 'Nova',
  V0bw75: 'Terri',
  e4G4sw: 'Violet',
  f1_user_mgpp8r25_d3y0f63br: 'George',
  f1_user_mgw6s6wg_xkjv4qz43: 'Helen',
  f1_user_mgx4gk7c_ga0w4dcol: 'Tyler',
  f1_user_mgxnm8r3_l7i1hpr7j: 'Phyllis',
  f1_user_mgyxc96r_0kz0iki6p: 'Suzanne',
  // New mappings from latest run
  '3b68b3ac55e7203e': 'Scott1',
  dQO1GtpH: 'Emery',
  fc19460048eedd78: 'F-emulator-2',
  z8lDebcJ: 'Benjamin',
  // Add your new mappings here
  '02e1dfc7bc25670a': 'Alex',
  '354ecfcb97bef68f': 'Maria',
  '492531d0bca5f430': 'David',
  '660a1e347ac91cd3': 'Sarah',
  '67d6342a1c41ba8a': 'Michael',
  a10a12c107f340ab: 'Carlos',
  ff8103851ffe07af: 'Lisa',
  // New mappings from latest run
  '325042372b10b512': 'Frances',
  '537cd354f648d2bf': 'Candice',
  '599ceb98983298dc': 'Rita',
  '6a1de2ae35379fb4': 'Donald',
  CBu85oHp: 'Janice',
  a1a930fd80118bc7: 'Frank',
  '38a720153a14c7b7': 'Pearl',
  RwmQumJ9: 'Isabel',
  f8e3f6e855dd44cd: 'Holly',
  y79uYfv3: 'Martha1',
  '919a98dfa99c68a7': 'Emery1',
  '43aaac8e937d289b': 'Shirley',
  '709affe2233e2241': 'Judith1',
  '9cc093fcaef57ad5': 'Hazel',
  b06a532186ab85c3: 'Vicki',
  ff12e8d0a05a3282: 'Wayne',
  // New mappings from latest run
  '02b9dcec9ec3fcf5': 'Wilma',
  '325b7267cbbd7a10': 'F-emulator-3',
  '61f4a21d1508f266': 'Alicia',
  '670102c0512247dc': 'Louis',
  db1044d6e3a0eaa8: 'Henrietta',
  dfacc24455bc6929: 'Diane',
  '1Z32e0Rn': 'Belinda',
  '0e7773284c4a4174': 'Cody',
  '3120e2dbcc626910': 'Delores',
  a5cf47840e62ab7f: 'Connie',
  d2b7f7bf55b876ef: 'Jose',
  ec32033f02be649e: 'Geraldine',
  // New mappings for unmapped usage report users
  '0c1010b19ec7ae2f': 'Emma',
  '14f3ef4a23804118': 'Oliver',
  '58c2e5e83e9c95d1': 'Sophia',
  '6867bcade056cb0a': 'Liam',
  '7526d960d753112d': 'Ava',
  '78f7918257b9a8f0': 'Noah',
  '7fbeeb93195af61e': 'Isabella',
  '88f16546d1fbcefa': 'William',
  '8fd1a318aeeaf046': 'Charlotte',
  '9d97d361b55e4c37': 'James',
  a504c5988f7be5b5: 'Amelia',
  ac7bb2c61eacae62: 'Brandon',
  b9561dbed4b40180: 'Mia',
  c96db0e7a4dd41aa: 'Lucas',
  d11dfe9a184b6e0b: 'Harper',
  // New mappings from latest run
  ecacabb568ff8dd9: 'Curtis',
  f9c6e424cce1c6b4: 'Emery2',
  // New mappings from latest analytics run (26-10-43)
  '38ad0d25f7481f12': 'Sharon',
  '88618660c3cb4dad': 'Yara',
  c855da131b8f4abc: 'Phoenix',
  '88b5876e577e263d': 'Faye',
  '41333abc82a6174d': 'Steven',
  ea9565e764d18acb: 'Ana',
  // New mappings for unmapped usage report users
  '0931abf6a3450d51': 'Nathan',
  '10f2f454944eff2a': 'Grace',
  '4cec3677050245db': 'Ethan',
  '589d5f332937ae4e': 'Olivia',
  '5cdff6e875c77e45': 'Mason',
  '670ffab7cb9f8002': 'Evelyn',
  '6b0404f2a621e5cc': 'Logan',
  '8de02fbb988bf780': 'Abigail',
  '8f82d849aaa1614e': 'Sebastian',
  '8fa72c920a694234': 'Madison',
  '917fc8a0c7d43a03': 'Jackson',
  ab3bcd85cad01b2b: 'Chloe',
  d08ad99e41682179: 'Aiden',
  // New f1_user mappings
  f1_user_mgpqpkfs_be34t6flw: 'Gabriel',
  f1_user_mgw2a3w4_nb72qtpwx: 'Zoe',
  f1_user_mgw9u459_din0a57zp: 'Caleb',
  f1_user_mgzhunh0_frt8i13zo: 'Natalie',
  f1_user_mgzpu8qc_74la4we1b: 'Isaac',
  // New mappings from latest analytics run (26-14-40)
  '20da3c36ce22f90d': 'Brittany',
  '34276882047190ff': 'Janice1',
  db9cccdfb90d7791: 'Vickie',
  '03e8b067bb5e8316': 'Brooke',
  '06c952eeaac2071f': 'Anita',
  '0d1e21f1f3669cfa': 'Catherine',
  '72645a8a8f261b5a': 'Cecilia',
  '0d5a318e93d5a1ff': 'Patricia',
  '2fd39e2abda0ad8d': 'Rebecca',
  '5b87da999f9a90f1': 'Monica',
  '6711c476de73504d': 'Stephanie',
  a8f4edbe7afe88e3: 'Diana',
  abb289af68fc1627: 'Pamela',
  cc692d18014c879f: 'Deborah',
  f1ffd78904d4ac84: 'Carol',
  // New mappings from latest analytics run (27-10-32)
  cb55d287aaf7ad74: 'Larry',
  '868b979c886680ed': 'Betty',
  // New mapping from latest analytics run (27-13-18)
  e5bc73ed8d032e86: 'Machine4',
  // New mappings from latest analytics run (27-19-09)
  '0cb43ddd021883cc': 'Molly',
  '6f2ce699a4a3e3ad': 'Paul',
  // New mappings from latest analytics run (28-11-15)
  '26d17cd5a4c7a99c': 'Lucas1',
  '713a3fc3257c449d': 'Mia1',
  d7e4b0e07fb83265: 'Ethan1',
  f4e71ba0e8d82589: 'Olivia1',
  f59f1228137fc6a0: 'Mason1',
  '01lDYE': 'Aaron1',
  '3y2HfA': 'Abigail1',
  '74mLvv': 'Ava1',
  DMGzrk: 'Benjamin1',
  JHVwWJ: 'Caleb1',
  LM12g5: 'Chloe1',
  Obcmat: 'Daniel1',
  QtSv43: 'Ella1',
  T8205c: 'Gabriel1',
  aJ3sXb: 'Hannah1',
  gIQ0OA: 'Isaac1',
  q8CknL: 'Jackson1',
  uXhhQk: 'Liam1',
  // New mappings from latest analytics run (28-19-46)
  '48b0c52d7905d63f': 'Sophia1',
  '50708dcf87df1ded': 'Emma1',
  f8f31618d1609bab: 'Noah1',
  OfEkW3: 'Ella2',
  // New mappings from latest analytics run (29-14-14)
  a34e87714880afdc: 'Logan1',
  '219deac4ca23ab88': 'Kay',
  '686cfbaf0bfeef33': 'Sarah1',
  '82c690482a146dd5': 'Bonnie',
  '9c0f940b85bd712d': 'Diana1',
  eTiu6IfG: 'Grace1',
  e9fc82eab5e0c4b7: 'Albert',
  e48f8122d780aaea: 'Logan2',
  // New mapping from latest analytics run (31-22-14)
  c0c4738f9b6fec42: 'Lane',
  // New mappings from latest analytics run (02-10-08)
  '63b2c9e8469128a0': 'Tracy',
  '2c7630dcd3fe12e2': 'Alex1',
  ffa026d1576cc684: 'Margie',
  // New hex ID mappings
  '467f9f52dd2822c9': 'Adrian',
  '560b59bebc428784': 'Adelaide',
  '928a298241ced5f0': 'Agatha',
  '94843856b09fff62': 'Agnes',
  c1f7928c39d2121f: 'Alfreda',
  e166c215f5213aa5: 'Allison',
  f35a714ca3a7c9cd: 'Alma',
  // New f1_user mappings
  f1_user_mgw5me97_qxh3z5mmo: 'Amanda',
  f1_user_mgw6gl3a_m2v6l1rta: 'Amber',
  f1_user_mgwc7859_z2fs4i9bd: 'Amparo',
  f1_user_mgwnaxzo_uvijax7w7: 'Amy',
  f1_user_mgxhmt4l_en704em2c: 'Anastasia',
  f1_user_mgxlaxbr_odotwvm4z: 'Andrea',
  // New mappings from latest analytics run (10-13-54)
  '62afdd512292c1d9': 'Maureen',
  '37745fe93137f8b1': 'Connie1',
  bd1920be5ed06730: 'Maureen1',
  '3cb4108b7c92cbfe': 'Alfreda1',
  '0a88ce2443e206c2': 'Indigo1',
  '13528cfd78826804': 'Ana1',
  '16b32358a1ac88b2': 'Annie',
  '2abe658239575306': 'Quinn',
  '2f2d1ce01c50f2ce': 'Madeline',
  '37a071a67de063d3': 'Jessie',
  '38bd126a495f4b00': 'Larry1',
  '3d5873ca6838eb97': 'Julie',
  '4d2eeb6374ca4932': 'Stacy',
  '51d187ead3b47b19': 'Alexandra',
  '53345b1abfb76eae': 'Julie1',
  '608cfa378d4dabe4': 'Charlene',
  '77e5c5acb40a8f27': 'Hilda',
  '8e94760fd103e42e': 'Jessie1',
  '909d68c8cacb2261': 'Carl',
  '9ce4bd705e55b200': 'Jody',
  b615c9d133762070: 'Randy',
  baf2beebda12056a: 'Martha2',
  bb3ff36d05977566: 'Adelaide1',
  befd506b37a76898: 'Abby',
  c9fbcbdc99adf4df: 'Thomas',
  d239feda5b16a30a: 'Ashley',
  fc2e86faa464f62e: 'Anna',
  '3df8cdf593075951': 'Jodi',
  b6144744b445c58a: 'James1',
  eae513332de5d0f9: 'Lydia',
  e356ce9237ff3169: 'Judy',
  '8db85b3e41035daf': 'Noah2',
  c1c8b7214d19a02d: 'Amber1',
  '089e2d7c08b9477e': 'Geraldine1',
  '300417c1939c2eec': 'Owen',
  '49311ab8a2307489': 'Laura',
  '77570a726d17a0f9': 'Nicole',
  '7edaa4ac96c28f57': 'Wendy',
  '880745d55fb86798': 'Felix',
  '8ede416241c4d7ae': 'Evelyn1',
  a542989748c265ff: 'Grace2',
  ad482432a48dd4ee: 'Adelaide2',
  b165b4c14a8e14bb: 'Maureen2',
  c545c703baab4d6b: 'Joshua',
  d787b9352434dd78: 'Francine',
  ffd42e96f4013495: 'Carla',
  // New f1_user mappings from latest run
  f1_user_mgpaf891_vexaovnbn: 'Andrew',
  f1_user_mgpn3ixf_afrpgigxu: 'Angela',
  f1_user_mgxqz80q_jqyyus0tz: 'Anthony',
  f1_user_mh6b16s2_92gjga8th: 'Arthur',
  // New mappings from latest analytics run (12-12-06)
  '509d55d1da79ce9b': 'Thomas1',
  '55ab333b1a921306': 'Eileen',
  '9ccbd0bc3745813e': 'Cindy',
  a81f0640b182149f: 'Lillie',
  '0a8c6bb18e5e5a0f': 'Helen1',
  '17d2b1b3c8ec7db2': 'River',
  '17eb36fa995b1fde': 'Annie1',
  '3e20b7d83ee0e2ef': 'Karen',
  '494084f05bdc1416': 'Erin',
  '63f416d4f25ffb09': 'Maria1',
  '6401ffb5ba5df145': 'Yuki',
  '720e3a4fec069b8e': 'Felicia',
  '7b6bab5a5ef6ed12': 'Elizabeth',
  '92cf324b4727d242': 'Maxine',
  '99608be3653d5856': 'Anastasia1',
  '9a4a13904abac5b4': 'Rosemary',
  a1e6ee6c296eb86e: 'Owen1',
  a235fd72ef795ea9: 'Douglas',
  af0dce9c92f44826: 'Ralph',
  bfb6b5a176f8f4c2: 'Judith2',
  c276159e8307b6f5: 'Maxine1',
  d6e55ef3da609154: 'Cheryl',
  f15b9a143a0fc83d: 'Aurora1',
  '81cb3d5d69478176': 'Kristina',
  '6cf8b3dee165a98b': 'June',
  e6dcf18b7d4333c7: 'Madeline1',
  '1bc67783246925a1': 'Maria2',
  '230fc89afd1d2574': 'Joseph',
  '24b5b77511d14ba7': 'Ana2',
  '6f03836c7f939a70': 'Eugene',
  f5f1b347173f91e5: 'Jeanne1',
};

// Map to store all ID to name mappings
const idToNameMap = new Map();
// Map to store name -> ID mappings for summaries/output
const nameToIdMap = new Map();

// Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyCqxmDiLQeh9UJSX2c7E9OmpLz_9uOGFS8',
  authDomain: 'widgis.firebaseapp.com',
  databaseURL: 'https://widgis-default-rtdb.europe-west1.firebasedatabase.app/',
  projectId: 'widgis',
  storageBucket: 'widgis.firebasestorage.app',
  messagingSenderId: '924390121565',
  appId: '1:924390121565:android:173522519dd732e36eadb4',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

function generateRandomName(id) {
  if (!idToNameMap.has(id)) {
    const existingNames = new Set(Array.from(idToNameMap.values()));

    let name;
    let attempts = 0;
    do {
      const randomIndex = Math.floor(Math.random() * randomNames.length);
      const baseName = randomNames[randomIndex];

      name = baseName;
      let counter = 1;
      while (existingNames.has(name)) {
        name = `${baseName}${counter}`;
        counter++;
      }
      attempts++;
    } while (existingNames.has(name) && attempts < 100);

    idToNameMap.set(id, name);
    console.log(`Generated new name for ID ${id}: ${name}`);
  }
  const name = idToNameMap.get(id);
  if (name && !nameToIdMap.has(name)) {
    nameToIdMap.set(name, id);
  }
  return name;
}

function convertTimestampToDate(timestamp) {
  const date = new Date(timestamp);
  const adjustedDate = new Date(date.getTime() + 2 * 60 * 60 * 1000);
  const month = String(adjustedDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(adjustedDate.getUTCDate()).padStart(2, '0');
  const hours = String(adjustedDate.getUTCHours()).padStart(2, '0');
  const minutes = String(adjustedDate.getUTCMinutes()).padStart(2, '0');
  const seconds = String(adjustedDate.getUTCSeconds()).padStart(2, '0');
  return `${month}-${day} ${hours}:${minutes}:${seconds}`;
}

function processGameData(data, gameType = null) {
  if (typeof data === 'object' && data !== null) {
    if (Array.isArray(data)) {
      return data.map(item => processGameData(item, gameType));
    } else {
      const result = {};
      for (const [key, value] of Object.entries(data)) {
        if (key === 'timestamp' && typeof value === 'number') {
          result.date = convertTimestampToDate(value);
        } else if (key === 'users' && typeof value === 'object') {
          const usersWithNames = {};
          for (const [userId, userData] of Object.entries(value)) {
            const userName = generateRandomName(userId);
            usersWithNames[userName] = processGameData(userData, gameType);
          }
          result[key] = usersWithNames;
        } else {
          result[key] = processGameData(value, gameType);
        }
      }
      return result;
    }
  }
  return data;
}

function parseDateTimeString(dateTimeStr) {
  const now = new Date();
  const year = now.getUTCFullYear();
  const m =
    dateTimeStr &&
    dateTimeStr.match(
      /^([0-1]?\d)-([0-3]?\d)\s+([0-2]?\d):([0-5]?\d):([0-5]?\d)$/
    );
  if (!m) return { date: null, time: null, epochMs: null };
  const [, MM, DD, HH, mm, SS] = m;
  const iso = `${year}-${String(MM).padStart(2, '0')}-${String(DD).padStart(
    2,
    '0'
  )}T${String(HH).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(
    SS
  ).padStart(2, '0')}Z`;
  const d = new Date(iso);
  return {
    date: `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(
      2,
      '0'
    )}-${String(d.getUTCDate()).padStart(2, '0')}`,
    time: `${String(d.getUTCHours()).padStart(2, '0')}:${String(
      d.getUTCMinutes()
    ).padStart(2, '0')}:${String(d.getUTCSeconds()).padStart(2, '0')}`,
    epochMs: d.getTime(),
  };
}

function toDateTimeStringFromEpoch(epochMs) {
  const d = new Date(epochMs);
  const MM = String(d.getUTCMonth() + 1).padStart(2, '0');
  const DD = String(d.getUTCDate()).padStart(2, '0');
  const HH = String(d.getUTCHours()).padStart(2, '0');
  const mm = String(d.getUTCMinutes()).padStart(2, '0');
  const SS = String(d.getUTCSeconds()).padStart(2, '0');
  return `${MM}-${DD} ${HH}:${mm}:${SS}`;
}

function aggregateAnalytics(raw, usersById) {
  const out = {};
  let totalEvents = 0;
  let earliestEvent = null;
  let latestEvent = null;

  const collectEvents = node => {
    const collected = [];
    const visit = n => {
      if (!n || typeof n !== 'object') return;
      if (typeof n.dateTime === 'string') {
        const parsed = parseDateTimeString(n.dateTime);
        collected.push({
          screenName: n.screenName,
          dateTime: n.dateTime,
          epochMs: parsed.epochMs,
        });
        return;
      }
      if (typeof n.timestamp === 'number') {
        collected.push({
          ...n,
          dateTime: toDateTimeStringFromEpoch(n.timestamp),
          epochMs: n.timestamp,
        });
        return;
      }
      for (const v of Object.values(n)) visit(v);
    };
    visit(node);
    collected.sort((a, b) => {
      if (a.epochMs != null && b.epochMs != null) return a.epochMs - b.epochMs;
      if (a.dateTime && b.dateTime) return a.dateTime.localeCompare(b.dateTime);
      return 0;
    });
    return collected.map(e => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      const { epochMs, timestamp, date, time, ...rest } = e;
      return rest;
    });
  };

  if (raw && typeof raw === 'object') {
    for (const [userId, subtree] of Object.entries(raw)) {
      if (!subtree || typeof subtree !== 'object') continue;
      const events = collectEvents(subtree);
      const info = (usersById && usersById[userId]) || {};
      const enrichedInfo = { ...info };

      // Remove lastSeen field as it's not accurate
      delete enrichedInfo.lastSeen;

      if (typeof enrichedInfo.createdAt === 'number') {
        enrichedInfo.createdAt = toDateTimeStringFromEpoch(
          enrichedInfo.createdAt
        );
      }
      if (typeof enrichedInfo.createAt === 'number') {
        enrichedInfo.createAt = toDateTimeStringFromEpoch(
          enrichedInfo.createAt
        );
      }

      const userName = idToNameMap.has(userId)
        ? idToNameMap.get(userId)
        : userId;

      out[userName] = {
        info: enrichedInfo,
        events,
      };

      // Track statistics
      totalEvents += events.length;

      if (events.length > 0) {
        const firstEvent = events[0];
        const lastEvent = events[events.length - 1];

        if (!earliestEvent || firstEvent.dateTime < earliestEvent) {
          earliestEvent = firstEvent.dateTime;
        }
        if (!latestEvent || lastEvent.dateTime > latestEvent) {
          latestEvent = lastEvent.dateTime;
        }
      }
    }
  }

  // Add summary object
  const userCount = Object.keys(out).length;
  const summary = {
    totalUsers: userCount,
    totalEvents: totalEvents,
    firstEventTime: earliestEvent,
    lastEventTime: latestEvent,
    users: Object.keys(out).map(userName => ({
      name: userName,
      userId: nameToIdMap.get(userName) || null,
      eventCount: out[userName].events.length,
      createdAt:
        out[userName].info.createdAt ||
        out[userName].info.createAt ||
        'Unknown',
      lastEventTime:
        out[userName].events.length > 0
          ? out[userName].events[out[userName].events.length - 1].dateTime
          : 'No events',
    })),
  };

  return {
    summary,
    ...out,
  };
}

async function loadGamesFromFirebase() {
  try {
    console.log('Loading games data from Firebase...');
    const gamesRef = ref(database, 'games');
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(
        () => reject(new Error('Firebase request timeout after 30 seconds')),
        30000
      );
    });
    const snapshotPromise = get(gamesRef);
    const snapshot = await Promise.race([snapshotPromise, timeoutPromise]);

    if (snapshot.exists()) {
      console.log('Games data loaded successfully');
      return snapshot.val();
    } else {
      throw new Error('No games data found in Firebase');
    }
  } catch (error) {
    console.error('Error loading games data:', error.message);
    throw error;
  }
}

async function loadAnalyticsFromFirebase() {
  const analyticsRef = ref(database, 'analytics');
  const timeout = new Promise((_, reject) =>
    setTimeout(
      () => reject(new Error('Firebase request timeout after 30 seconds')),
      30000
    )
  );
  const snap = await Promise.race([get(analyticsRef), timeout]);
  if (!snap.exists()) throw new Error('No analytics data found');
  return snap.val();
}

async function loadUsersFromFirebase() {
  const usersRef = ref(database, 'users');
  const timeout = new Promise((_, reject) =>
    setTimeout(
      () => reject(new Error('Firebase request timeout after 30 seconds')),
      30000
    )
  );
  const snap = await Promise.race([get(usersRef), timeout]);
  if (!snap.exists()) return {};
  return snap.val();
}

async function main() {
  const now = new Date();
  // Use UTC for all date/time operations
  const day = String(now.getUTCDate()).padStart(2, '0');
  const hour = String(now.getUTCHours()).padStart(2, '0');
  const minute = String(now.getUTCMinutes()).padStart(2, '0');
  const dateTimeString = `${day}-${hour}-${minute}`;

  const gameDataFile = `/Users/firashmedi/f1-widgi/analytics/game-data-${dateTimeString}.json`;
  const usageReportFile = `/Users/firashmedi/f1-widgi/analytics/usage-report-${dateTimeString}.json`;

  try {
    // Load known mappings
    for (const [id, name] of Object.entries(knownMappings)) {
      idToNameMap.set(id, name);
      nameToIdMap.set(name, id);
    }
    console.log('Loaded known ID to name mappings');

    // Process games data
    console.log('=== PROCESSING GAMES DATA ===');
    const gameData = await loadGamesFromFirebase();
    const convertedData = {};
    const playerNames = new Set();
    const userLatestDateMap = new Map();
    const userInitialDateMap = new Map();
    const userPlayCountsMap = new Map();

    for (const [gameType, gameTypeData] of Object.entries(gameData)) {
      if (gameType !== 'globalUserSummary') {
        convertedData[gameType] = processGameData(gameTypeData, gameType);

        // Track play counts and dates for summary
        if (convertedData[gameType].users) {
          for (const [userName, userPlays] of Object.entries(
            convertedData[gameType].users
          )) {
            if (Array.isArray(userPlays) && userPlays.length > 0) {
              playerNames.add(userName);

              // Update play count for this user
              if (!userPlayCountsMap.has(userName)) {
                userPlayCountsMap.set(userName, {});
              }
              const userCounts = userPlayCountsMap.get(userName);
              userCounts[gameType] = userPlays.length;

              // Track latest and initial play dates
              for (const entry of userPlays) {
                if (entry.date) {
                  const currentLatest = userLatestDateMap.get(userName);
                  const currentInitial = userInitialDateMap.get(userName);

                  // Update latest date
                  if (!currentLatest || entry.date > currentLatest) {
                    userLatestDateMap.set(userName, entry.date);
                  }

                  // Update initial date (earliest date)
                  if (!currentInitial || entry.date < currentInitial) {
                    userInitialDateMap.set(userName, entry.date);
                  }
                }
              }
            }
          }
        }
      }
    }

    // Create summary object
    const allUserNames = Array.from(playerNames);
    const sortedUsersByDate = allUserNames
      .map(userName => ({
        name: userName,
        userId: nameToIdMap.get(userName) || null,
        latestDate: userLatestDateMap.get(userName) || 'No data',
        initialDate: userInitialDateMap.get(userName) || 'No data',
        playCounts: userPlayCountsMap.get(userName) || {},
        totalPlays: Object.values(userPlayCountsMap.get(userName) || {}).reduce(
          (sum, count) => sum + count,
          0
        ),
      }))
      .sort((a, b) => {
        if (a.latestDate === 'No data') return 1;
        if (b.latestDate === 'No data') return -1;
        return b.latestDate.localeCompare(a.latestDate); // Most recent first
      });

    const userLatestDates = {};
    for (const user of sortedUsersByDate) {
      userLatestDates[user.name] = {
        userId: user.userId,
        latestDate: user.latestDate,
        initialDate: user.initialDate,
        playCounts: user.playCounts,
        totalPlays: user.totalPlays,
      };
    }

    // Calculate total plays for each game
    const gameTotals = {};
    for (const [gameType, gameTypeData] of Object.entries(convertedData)) {
      if (gameTypeData.users) {
        const totalPlays = Object.values(gameTypeData.users).reduce(
          (sum, userPlays) => {
            if (Array.isArray(userPlays)) {
              return sum + userPlays.length;
            }
            return sum;
          },
          0
        );
        gameTotals[gameType] = totalPlays;
      }
    }

    // Create final game data with summary
    const finalGameData = {
      summary: {
        totalUniqueUsers: allUserNames.length,
        allUsers: allUserNames
          .map(name => ({ name, userId: nameToIdMap.get(name) || null }))
          .sort((a, b) => a.name.localeCompare(b.name)),
        userLatestDates: userLatestDates,
        gameTotals: gameTotals,
      },
      ...convertedData,
    };

    fs.writeFileSync(
      gameDataFile,
      JSON.stringify(finalGameData, null, 2),
      'utf8'
    );
    console.log(`Game data saved to ${gameDataFile}`);

    // Process usage analytics
    console.log('=== PROCESSING USAGE ANALYTICS ===');
    const rawAnalytics = await loadAnalyticsFromFirebase();
    const usersById = await loadUsersFromFirebase();
    const usageReport = aggregateAnalytics(rawAnalytics, usersById);

    fs.writeFileSync(
      usageReportFile,
      JSON.stringify(usageReport, null, 2),
      'utf8'
    );
    console.log(`Usage analytics written to ${usageReportFile}`);

    console.log('\n=== CONVERSION COMPLETED SUCCESSFULLY ===');
    console.log(`Generated files:`);
    console.log(`- Game data: ${gameDataFile}`);
    console.log(`- Usage report: ${usageReportFile}`);

    await deleteApp(app);
    process.exit(0);
  } catch (error) {
    console.error('Error:', error.message);
    await deleteApp(app);
    process.exit(1);
  }
}

if (require.main === module) {
  process.on('SIGINT', async () => {
    console.log('\nScript interrupted by user');
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(0);
  });

  process.on('SIGTERM', async () => {
    console.log('\nScript terminated');
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(0);
  });

  process.on('uncaughtException', async error => {
    console.error('Uncaught Exception:', error.message);
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(1);
  });

  process.on('unhandledRejection', async (reason, promise) => {
    console.error('Unhandled Rejection at:', promise, 'reason:', reason);
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(1);
  });

  main().catch(async error => {
    console.error('Script failed:', error.message);
    try {
      await deleteApp(app);
    } catch (_) {}
    process.exit(1);
  });
}
