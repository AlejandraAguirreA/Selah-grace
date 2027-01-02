window.BIBLE_BOOKS = [
  { name: 'Genesis', chapters: 50 }, { name: 'Exodus', chapters: 40 }, { name: 'Ruth', chapters: 4 },
  { name: '1 Samuel', chapters: 31 }, { name: 'Esther', chapters: 10 }, { name: 'Psalms', chapters: 150 },
  { name: 'Proverbs', chapters: 31 }, { name: 'Isaiah', chapters: 66 }, { name: 'Lamentations', chapters: 5 },
  { name: 'Matthew', chapters: 28 }, { name: 'Luke', chapters: 24 }, { name: 'John', chapters: 21 },
  { name: 'Romans', chapters: 16 }, { name: 'Philippians', chapters: 4 }, { name: 'James', chapters: 5 }
];

window.WOMEN_LIST = ['Sarah','Hannah','Ruth','Esther','Deborah','Mary & Martha','Elizabeth','Abigail'];
window.TOPIC_LIST = ['Faith','Prayer','Forgiveness','Wisdom','Christian Motherhood','Trusting God','Gratitude','Holiness'];

window.SEED_STUDIES = [
  // 5-MINUTE STUDIES (12 topics: 1-7 free, 8-12 shaded with title)
  { id: 's5_1', duration: 5, order: 1, featured: true, published: true, category: 'Biblical Topics', topic: 'Trusting God', book: 'Proverbs', reference: 'Proverbs 3:5–6', title: 'Learning to Trust God', subtitle: 'Wholehearted reliance over self-understanding' },
  { id: 's5_2', duration: 5, order: 2, featured: false, published: true, category: 'Biblical Topics', topic: 'God’s Character', book: 'James', reference: 'James 1:17', title: "God's Unchanging Character", subtitle: 'Steady hope in shifting seasons' },
  { id: 's5_3', duration: 5, order: 3, featured: false, published: true, category: 'Biblical Topics', topic: 'Peace', book: 'John', reference: 'John 14:27', title: 'Finding Peace in Difficult Moments', subtitle: 'Receiving Christ’s peace in anxious hours' },
  { id: 's5_4', duration: 5, order: 4, featured: false, published: true, category: 'Biblical Topics', topic: 'Gratitude', book: '1 Thessalonians', reference: '1 Thessalonians 5:16–18', title: 'The Importance of Gratitude', subtitle: 'Rejoicing and giving thanks in every season' },
  { id: 's5_5', duration: 5, order: 5, featured: true, published: true, category: 'Biblical Topics', topic: 'God’s Character', book: 'Lamentations', reference: 'Lamentations 3:22–23', title: "God's Daily Mercies", subtitle: 'Fresh compassion waiting every morning' },
  { id: 's5_6', duration: 5, order: 6, featured: false, published: true, category: 'Biblical Topics', topic: 'Prayer', book: 'Philippians', reference: 'Philippians 4:6–7', title: 'Learning to Pray', subtitle: 'Bringing every burden honestly to God' },
  { id: 's5_7', duration: 5, order: 7, featured: false, published: true, category: 'Biblical Topics', topic: 'Faith', book: '2 Corinthians', reference: '2 Corinthians 5:7', title: 'Walking by Faith', subtitle: 'Trusting God’s promises beyond what we see' },
  { id: 's5_8', duration: 5, order: 8, featured: false, published: true, category: 'Biblical Topics', topic: 'God’s Character', book: 'Deuteronomy', reference: 'Deuteronomy 7:9', title: "God's Faithfulness", subtitle: 'The covenant-keeping God across generations' },
  { id: 's5_9', duration: 5, order: 9, featured: false, published: true, category: 'Biblical Topics', topic: 'Spiritual Growth', book: 'Hebrews', reference: 'Hebrews 4:12', title: "The Power of God's Word", subtitle: 'Living and active truth for the soul' },
  { id: 's5_10', duration: 5, order: 10, featured: false, published: true, category: 'Biblical Topics', topic: 'Peace', book: 'Psalms', reference: 'Psalm 46:10', title: 'Learning to Be Still Before God', subtitle: 'Resting in God’s sovereign strength' },
  { id: 's5_11', duration: 5, order: 11, featured: false, published: true, category: 'Biblical Topics', topic: 'God’s Character', book: '1 John', reference: '1 John 3:1', title: "God's Love for His Children", subtitle: 'Held securely as daughters of God' },
  { id: 's5_12', duration: 5, order: 12, featured: false, published: true, category: 'Biblical Topics', topic: 'Faith', book: '2 Corinthians', reference: '2 Corinthians 12:9', title: 'Finding Strength in Weakness', subtitle: 'Sufficient grace when energy runs dry' },

  // 10-MINUTE STUDIES (8 topics: 1-7 free, 8 shaded)
  { id: 's10_1', duration: 10, order: 1, featured: true, published: true, category: 'Biblical Topics', topic: 'Grace', book: 'Ephesians', reference: 'Ephesians 2:8–10', title: "Understanding God's Grace", subtitle: 'Saved by grace and created for good works' },
  { id: 's10_2', duration: 10, order: 2, featured: false, published: true, category: 'Biblical Topics', topic: 'Spiritual Growth', book: 'Micah', reference: 'Micah 6:8', title: 'What Does It Mean to Walk With God?', subtitle: 'Justice, mercy, and humble daily fellowship' },
  { id: 's10_3', duration: 10, order: 3, featured: false, published: true, category: 'Women of the Bible', topic: 'Hannah', book: '1 Samuel', reference: '1 Samuel 1:10–11', title: 'Learning From the Life of Hannah', subtitle: 'Honest lament and surrendered trust' },
  { id: 's10_4', duration: 10, order: 4, featured: false, published: true, category: 'Biblical Topics', topic: 'Obedience', book: 'John', reference: 'John 14:15–21', title: 'The Importance of Obedience', subtitle: 'Loving Christ through faithful obedience' },
  { id: 's10_5', duration: 10, order: 5, featured: false, published: true, category: 'Biblical Topics', topic: 'Wisdom', book: 'Proverbs', reference: 'Proverbs 2:1–6', title: 'Understanding Biblical Wisdom', subtitle: 'Seeking discernment from the Lord' },
  { id: 's10_6', duration: 10, order: 6, featured: false, published: true, category: 'Biblical Topics', topic: 'Faith', book: 'Isaiah', reference: 'Isaiah 41:10', title: 'How to Deal With Fear Through Faith', subtitle: 'Upheld by God’s righteous right hand' },
  { id: 's10_7', duration: 10, order: 7, featured: false, published: true, category: 'Biblical Topics', topic: 'Gratitude', book: 'Philippians', reference: 'Philippians 4:11–13', title: 'What Does the Bible Teach About Contentment?', subtitle: 'Learning peace in plenty and in need' },
  { id: 's10_8', duration: 10, order: 8, featured: false, published: true, category: 'Biblical Topics', topic: 'Obedience', book: 'Romans', reference: 'Romans 12:1–2', title: 'The Meaning of Surrendering to God', subtitle: 'Offering daily life as living worship' },

  // 15-MINUTE STUDIES (8 topics: 1-7 free, 8 shaded)
  { id: 's15_1', duration: 15, order: 1, featured: false, published: true, category: 'Books of the Bible', topic: 'God’s Character', book: 'Exodus', reference: 'Exodus 34:6–7', title: 'Understanding the Character of God Through Exodus', subtitle: 'Slow to anger, abounding in steadfast love' },
  { id: 's15_2', duration: 15, order: 2, featured: true, published: true, category: 'Women of the Bible', topic: 'Ruth', book: 'Ruth', reference: 'Ruth 1:16–17', title: "The Life of Ruth: Faithfulness and God's Providence", subtitle: 'Covenant loyalty in ordinary Bethlehem days' },
  { id: 's15_3', duration: 15, order: 3, featured: false, published: true, category: 'Books of the Bible', topic: 'Prayer', book: 'Philippians', reference: 'Philippians 4:6–7', title: 'Studying Philippians 4:6–7', subtitle: 'Thankful prayer and the guarding peace of God' },
  { id: 's15_4', duration: 15, order: 4, featured: false, published: true, category: 'Biblical Topics', topic: 'Spiritual Growth', book: 'Romans', reference: 'Romans 12:2', title: 'What Does It Mean to Renew Your Mind?', subtitle: 'Transformation through Scripture over culture' },
  { id: 's15_5', duration: 15, order: 5, featured: false, published: true, category: 'Biblical Topics', topic: 'Grace', book: 'Titus', reference: 'Titus 2:11–14', title: 'Understanding the Biblical Meaning of Grace', subtitle: 'Grace that saves and trains us in godliness' },
  { id: 's15_6', duration: 15, order: 6, featured: false, published: true, category: 'Biblical Topics', topic: 'Trusting God', book: 'Genesis', reference: 'Genesis 50:20', title: 'Learning From the Life of Joseph', subtitle: 'God’s sovereign good amid deep betrayal' },
  { id: 's15_7', duration: 15, order: 7, featured: false, published: true, category: 'Women of the Bible', topic: 'Mary & Martha', book: 'Luke', reference: 'Luke 10:38–42', title: 'Mary & Martha: Choosing the Good Part', subtitle: 'Devotion anchored at the feet of Jesus' },
  { id: 's15_8', duration: 15, order: 8, featured: false, published: true, category: 'Women of the Bible', topic: 'Abigail', book: '1 Samuel', reference: '1 Samuel 25:32–33', title: 'Abigail: Wisdom & Peacemaking', subtitle: 'Speaking truth with humility in crisis' },

  // 20-MINUTE STUDIES (8 topics: 1-7 free, 8 shaded)
  { id: 's20_1', duration: 20, order: 1, featured: true, published: true, category: 'Books of the Bible', topic: 'Trusting God', book: 'Psalms', reference: 'Psalm 23:1–6', title: 'An In-Depth Study of Psalm 23', subtitle: 'Walking with the Good Shepherd through every valley' },
  { id: 's20_2', duration: 20, order: 2, featured: false, published: true, category: 'Books of the Bible', topic: 'Faith', book: 'Genesis', reference: 'Genesis 12:1–3', title: "Understanding God's Covenant With Abraham", subtitle: 'Promise, calling, and blessing to all nations' },
  { id: 's20_3', duration: 20, order: 3, featured: false, published: true, category: 'Women of the Bible', topic: 'Esther', book: 'Esther', reference: 'Esther 4:13–16', title: "The Life of Esther and God's Providence", subtitle: 'Quiet courage for such a time as this' },
  { id: 's20_4', duration: 20, order: 4, featured: false, published: true, category: 'Biblical Topics', topic: 'Christian Character', book: 'Galatians', reference: 'Galatians 5:22–25', title: 'The Fruit of the Spirit', subtitle: 'Character grown by walking with the Spirit' },
  { id: 's20_5', duration: 20, order: 5, featured: false, published: true, category: 'Books of the Bible', topic: 'James', book: 'James', reference: 'James 1:2–5', title: 'Understanding the Book of James', subtitle: 'Living faith, trials, and heavenly wisdom' },
  { id: 's20_6', duration: 20, order: 6, featured: false, published: true, category: 'Biblical Topics', topic: 'Forgiveness', book: 'Ephesians', reference: 'Ephesians 4:31–32', title: 'The Biblical Meaning of Forgiveness', subtitle: 'Forgiving others as God in Christ forgave us' },
  { id: 's20_7', duration: 20, order: 7, featured: false, published: true, category: 'Women of the Bible', topic: 'Deborah', book: 'Judges', reference: 'Judges 4:4–9', title: 'Deborah: Courageous Faithfulness', subtitle: 'Leading with prophetic wisdom and trust' },
  { id: 's20_8', duration: 20, order: 8, featured: false, published: true, category: 'Women of the Bible', topic: 'Elizabeth', book: 'Luke', reference: 'Luke 1:5–13', title: 'Elizabeth: Quiet Faith in Long Waiting', subtitle: 'Blameless perseverance answered by grace' },

  // 30-MINUTE STUDIES (8 topics: 1-7 free, 8 shaded)
  { id: 's30_1', duration: 30, order: 1, featured: false, published: true, category: 'Books of the Bible', topic: 'Christian Character', book: 'Matthew', reference: 'Matthew 5:1–16', title: 'An In-Depth Study of the Sermon on the Mount', subtitle: 'Kingdom humility, hunger for righteousness, and salt & light' },
  { id: 's30_2', duration: 30, order: 2, featured: false, published: true, category: 'Books of the Bible', topic: 'Obedience', book: 'Exodus', reference: 'Exodus 3:1–15', title: 'The Life and Ministry of Moses', subtitle: 'God’s holiness at the burning bush and faithful calling' },
  { id: 's30_3', duration: 30, order: 3, featured: false, published: true, category: 'Books of the Bible', topic: 'Faith', book: 'Romans', reference: 'Romans 1:16–17', title: 'Understanding the Book of Romans', subtitle: 'Righteousness revealed from faith to faith' },
  { id: 's30_4', duration: 30, order: 4, featured: false, published: true, category: 'Biblical Topics', topic: 'God’s Character', book: 'Psalms', reference: 'Psalm 103:8–18', title: 'The Character of God Throughout the Old Testament', subtitle: 'Merciful, gracious, and faithful to His covenant' },
  { id: 's30_5', duration: 30, order: 5, featured: false, published: true, category: 'Biblical Topics', topic: 'Holiness', book: '1 Peter', reference: '1 Peter 1:14–16', title: 'The Biblical Meaning of Holiness', subtitle: 'Set apart for God in ordinary daily life' },
  { id: 's30_6', duration: 30, order: 6, featured: false, published: true, category: 'Biblical Topics', topic: 'Faith', book: 'James', reference: 'James 2:14–26', title: 'The Relationship Between Faith and Obedience', subtitle: 'Saving faith evidenced through loving action' },
  { id: 's30_7', duration: 30, order: 7, featured: false, published: true, category: 'Women of the Bible', topic: 'Sarah', book: 'Genesis', reference: 'Genesis 18:10–14', title: 'Sarah: Trusting God’s Promise Over Time', subtitle: 'Is anything too hard for Yahweh?' },
  { id: 's30_8', duration: 30, order: 8, featured: false, published: true, category: 'Biblical Topics', topic: 'Spiritual Growth', book: 'Ephesians', reference: 'Ephesians 6:10–18', title: 'Standing Firm in the Armor of God', subtitle: 'Truth, righteousness, faith, and prayer' },

  // 60-MINUTE STUDIES (8 topics: 1-7 free, 8 shaded)
  { id: 's60_1', duration: 60, order: 1, featured: true, published: true, category: 'Books of the Bible', topic: 'Ruth', book: 'Ruth', reference: 'Ruth 1–4', title: 'Complete Chapter-by-Chapter Bible Study: Ruth', subtitle: 'From famine and bitterness to kinsman redemption' },
  { id: 's60_2', duration: 60, order: 2, featured: false, published: true, category: 'Books of the Bible', topic: 'God’s Character', book: 'Genesis', reference: 'Genesis 1:1–31', title: 'An In-Depth Study of Genesis 1', subtitle: 'Creation order, image of God, and Sabbath rest' },
  { id: 's60_3', duration: 60, order: 3, featured: false, published: true, category: 'Books of the Bible', topic: 'God’s Character', book: 'Exodus', reference: 'Exodus 12–15', title: "Understanding the Exodus and God's Deliverance", subtitle: 'Passover lamb, Red Sea rescue, and song of redemption' },
  { id: 's60_4', duration: 60, order: 4, featured: false, published: true, category: 'Books of the Bible', topic: 'Trusting God', book: 'Genesis', reference: 'Genesis 37–50', title: 'The Life of Joseph: A Complete Biblical Study', subtitle: 'Providence from the pit to Egypt’s palace' },
  { id: 's60_5', duration: 60, order: 5, featured: false, published: true, category: 'Books of the Bible', topic: 'James', book: 'James', reference: 'James 1–5', title: 'An In-Depth Study of the Book of James', subtitle: 'Endurance, wisdom, speech, humility, and fervent prayer' },
  { id: 's60_6', duration: 60, order: 6, featured: false, published: true, category: 'Biblical Topics', topic: 'God’s Character', book: 'Isaiah', reference: 'Isaiah 46:9–11', title: "The Doctrine of God's Sovereignty", subtitle: 'His counsel stands across history and personal trials' },
  { id: 's60_7', duration: 60, order: 7, featured: false, published: true, category: 'Biblical Topics', topic: 'Faith', book: 'Luke', reference: 'Luke 24:25–27', title: "Understanding God's Redemptive Plan Throughout Scripture", subtitle: 'Tracing Christ from Genesis to Revelation' },
  { id: 's60_8', duration: 60, order: 8, featured: false, published: true, category: 'Books of the Bible', topic: 'Spiritual Growth', book: 'Ephesians', reference: 'Ephesians 1–6', title: 'Complete Study of Ephesians: Riches in Christ', subtitle: 'Seated with Christ and walking in unity and light' }
];

window.SEED_FLASHCARDS = [
  { id: 'fc_1', reference: 'Lamentations 3:22–23', text: 'They are new every morning. Great is your faithfulness.', topic: 'Faithfulness', tier: 'free' },
  { id: 'fc_2', reference: 'Proverbs 3:5–6', text: 'Trust in Yahweh with all your heart, and don\'t lean on your own understanding.', topic: 'Trusting God', tier: 'free' },
  { id: 'fc_3', reference: '1 Peter 5:7', text: 'casting all your worries on him, because he cares for you.', topic: 'Peace', tier: 'free' },
  { id: 'fc_4', reference: 'Philippians 4:6–7', text: 'In nothing be anxious, but in everything, by prayer and petition with thanksgiving, let your requests be made known to God.', topic: 'Prayer', tier: 'premium' },
  { id: 'fc_5', reference: 'James 1:5', text: 'But if any of you lacks wisdom, let him ask of God, who gives to all liberally and without reproach.', topic: 'Wisdom', tier: 'premium' }
];
// FIN DATA.JS
