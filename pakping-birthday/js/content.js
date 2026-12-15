/* ==========================================================================
   content.js — every word on the page, in Thai (primary) and English.
   Edit the text here; the markup only holds keys (data-i18n="...").
   {n} is replaced with a number at runtime. <br> is allowed.
   ========================================================================== */
window.CONTENT = {
  name: 'Pakping',

  /* Memories: set `photo` to an image path (e.g. 'photos/beach.jpg') to show a
     real photo instead of the drawn scene. Captions are keys in STR below. */
  memories: [
    { scene: 'sceneDrinks', photo: '', tape: 'pink', tilt: -4, front: 'mem1_front', back: 'mem1_back' },
    { scene: 'sceneNight', photo: '', tape: 'lav', tilt: 3, front: 'mem2_front', back: 'mem2_back' },
    { scene: 'sceneMeadow', photo: '', tape: 'sage', tilt: -2, front: 'mem3_front', back: 'mem3_back' },
    { scene: 'sceneSea', photo: '', tape: 'butter', tilt: 4, front: 'mem4_front', back: 'mem4_back' }
  ],

  gifts: [
    { color: 'lav', ribbon: 'rose', wish: 'gift1' },
    { color: 'butter', ribbon: 'sageDeep', wish: 'gift2' },
    { color: 'pink', ribbon: 'lavDeep', wish: 'gift3' }
  ],

  balloons: [
    { color: 'pink', word: 'bw1' }, { color: 'butter', word: 'bw2' }, { color: 'lav', word: 'bw3' },
    { color: 'sage', word: 'bw4' }, { color: 'rose', word: 'bw5' }, { color: 'sky', word: 'bw6' }
  ],

  STR: {
    th: {
      doc_title: 'สุขสันต์วันเกิดนะ Pakping ♡',
      skip: 'ข้ามไปยังเนื้อหา',
      nav_label: 'สารบัญสมุด',
      nav_cover: 'หน้าปก',
      nav_wish: 'เป่าเทียน',
      nav_gifts: 'ของขวัญ',
      nav_memories: 'ความทรงจำ',
      nav_letter: 'จดหมาย',
      nav_balloons: 'ลูกโป่ง',
      lang_btn: 'EN',
      lang_aria: 'เปลี่ยนเป็นภาษาอังกฤษ',
      sound_on: 'เสียง: เปิด',
      sound_off: 'เสียง: ปิด',

      cover_tag: 'สมุดวันเกิดเล่มเล็ก',
      cover_msg: 'สุขสันต์วันเกิดนะ <span class="name">Pakping</span>',
      cover_sub: 'สมุดเล่มนี้ตั้งใจวาด ตั้งใจระบาย และตั้งใจตกแต่ง<span class="nw">ให้เธอคนเดียวเลย</span><br>ค่อยๆ เปิดดูทีละหน้านะ',
      cover_btn: 'เปิดสมุดกันเลย',
      cover_note: 'วาดเองทุกหน้าเลยนะ<br>เบี้ยวนิดหน่อยอย่าว่ากันน้า',
      cover_date: 'วันพิเศษของเธอ',

      wish_sub: 'หลับตา อธิษฐานในใจ แล้วแตะที่เปลวไฟเพื่อเป่าเทียนทีละเล่มนะ',
      wish_left: 'เหลือเทียนอีก {n} เล่ม',
      wish_done: 'เย้! ขอให้ทุกคำอธิษฐานของเธอเป็นจริงนะ',
      wish_reset: 'จุดเทียนใหม่อีกรอบ',
      wish_note: 'อธิษฐานดังๆ ไม่ได้นะ เดี๋ยวไม่เป็นจริง',
      candle_label: 'เป่าเทียนเล่มที่ {n}',

      gifts_sub: 'มีกล่องของขวัญซ่อนคำอวยพรไว้ 3 กล่อง แตะเพื่อแกะได้เลย',
      gift_label: 'แกะของขวัญกล่องที่ {n}',
      gift_hint: 'แตะเพื่อแกะ',
      gift_close: 'ปิดกล่อง',
      gift1: 'ขอให้สุขภาพแข็งแรง กินอะไรก็อร่อย และนอนหลับฝันดีทุกคืนนะ',
      gift2: 'ขอให้ทุกเรื่องที่ตั้งใจไว้ ค่อยๆ สำเร็จทีละอย่าง แบบไม่ต้องรีบเลย',
      gift3: 'ขอให้ปีนี้มีแต่คนใจดีอยู่รอบตัว และมีเรื่องให้ยิ้มได้ทุกวัน',
      gifts_note: 'กล่องที่ 2 ห่อนานสุด!',

      mem_sub: 'แตะที่รูปเพื่อพลิกอ่านข้อความด้านหลังนะ',
      mem_flip: 'พลิกรูป: {t}',
      mem1_front: 'ชานม<span class="nw">แก้วโปรด</span>ของเรา',
      mem1_back: 'ของอร่อยจะอร่อยขึ้นอีกเท่าตัว เวลาได้กินด้วยกันกับเธอ',
      mem2_front: 'คืนที่ดาวเต็มฟ้า',
      mem2_back: 'ขอบคุณที่อยู่ข้างๆ กันเสมอ ทั้งวันที่สดใสและวันที่เหนื่อยๆ',
      mem3_front: 'ดอกไม้ข้างทาง',
      mem3_back: 'เหมือนเธอเลย ตัวเล็กๆ แต่ทำให้ทั้งวันสดใสขึ้นมาได้',
      mem4_front: 'ทะเลวันนั้น',
      mem4_back: 'อยากไปเที่ยวด้วยกันอีกหลายๆ ที่เลยนะ สัญญาแล้วนะ',
      mem_note: 'รูปโปรด!',

      letter_sub: 'มีจดหมายมาส่งถึงเธอ แตะที่ซองเพื่อเปิดอ่านนะ',
      env_label: 'เปิดซองจดหมาย',
      env_peek: 'ถึง Pakping ♡',
      letter_to: 'ถึง Pakping ที่น่ารัก',
      letter_p1: 'สุขสันต์วันเกิดนะ ปีนี้ก็เป็นอีกปีที่ดีใจมากๆ ที่ได้มีเธออยู่ในชีวิต ขอบคุณสำหรับทุกเสียงหัวเราะ ทุกคำปลอบใจ และทุกวันธรรมดาที่กลายเป็นวันพิเศษเพราะมีเธออยู่ด้วย',
      letter_p2: 'ขอให้อายุใหม่นี้ใจดีกับเธอ เหมือนที่เธอใจดีกับทุกคนรอบตัว ถ้าวันไหนเหนื่อยก็พักได้นะ ไม่ต้องเก่งตลอดเวลาก็ได้ เพราะแค่เป็นตัวเธอเองก็น่ารักที่สุดแล้ว',
      letter_p3: 'ขอให้ได้เจอแต่สิ่งดีๆ ได้ทำในสิ่งที่รัก และมีความสุขในทุกๆ วันนะ',
      letter_sign: 'รักและคิดถึงเสมอ<br>จาก คนที่ทำสมุดเล่มนี้ให้เธอ',
      letter_close: 'พับจดหมายเก็บ',

      balloons_sub: 'แตะลูกโป่งเพื่อดูว่าข้างในซ่อนอะไรไว้',
      balloon_label: 'แตะลูกโป่ง',
      bw1: 'ยิ้มเยอะๆ',
      bw2: 'สุขภาพแข็งแรง',
      bw3: 'เจอแต่เรื่องดีๆ',
      bw4: 'นอนหลับฝันดี',
      bw5: 'ปังทุกเรื่อง',
      bw6: 'มีความสุขมากๆ',
      final_msg: 'ขอให้อายุใหม่นี้เป็นปีที่สดใสที่สุดของเธอนะ',
      balloons_reset: 'เป่าลูกโป่งใหม่',
      back_top: 'กลับไปหน้าแรก',
      footer: 'ทำด้วยมือ ด้วยดินสอสี และด้วยหัวใจทั้งดวง'
    },

    en: {
      doc_title: 'Happy Birthday, Pakping ♡',
      skip: 'Skip to content',
      nav_label: 'Scrapbook pages',
      nav_cover: 'Cover',
      nav_wish: 'Wish',
      nav_gifts: 'Gifts',
      nav_memories: 'Memories',
      nav_letter: 'Letter',
      nav_balloons: 'Balloons',
      lang_btn: 'ไทย',
      lang_aria: 'Switch to Thai',
      sound_on: 'Sound: on',
      sound_off: 'Sound: off',

      cover_tag: 'a little birthday journal',
      cover_msg: 'Happy birthday, <span class="name">Pakping</span>',
      cover_sub: 'Every page of this little book was drawn, painted and decorated just for you.<br>Take your time and turn the pages slowly.',
      cover_btn: 'Open the scrapbook',
      cover_note: 'drawn by hand, every page!<br>forgive the wobbly lines',
      cover_date: 'your special day',

      wish_sub: 'Close your eyes, make a wish, then tap each flame to blow out the candles.',
      wish_left: '{n} candles left',
      wish_done: 'Yay! May every one of your wishes come true.',
      wish_reset: 'Light the candles again',
      wish_note: "don't say it out loud!",
      candle_label: 'Blow out candle {n}',

      gifts_sub: 'Three little boxes, each hiding a wish. Tap one to unwrap it.',
      gift_label: 'Unwrap gift {n}',
      gift_hint: 'tap to unwrap',
      gift_close: 'Close the box',
      gift1: 'Wishing you good health, delicious food and sweet dreams every night.',
      gift2: 'May everything you are working towards come true, one step at a time, no rush.',
      gift3: 'May this year fill your days with kind people and little reasons to smile.',
      gifts_note: 'box no. 2 took the longest to wrap!',

      mem_sub: 'Tap a photo to flip it over and read the back.',
      mem_flip: 'Flip photo: {t}',
      mem1_front: 'our favourite milk tea',
      mem1_back: 'Good food always tastes twice as good when I get to share it with you.',
      mem2_front: 'the night full of stars',
      mem2_back: 'Thank you for always being there, on the bright days and the tired ones.',
      mem3_front: 'flowers by the road',
      mem3_back: 'Just like you: small, but they make the whole day brighter.',
      mem4_front: 'that day at the sea',
      mem4_back: "Let's go on many more trips together. That's a promise.",
      mem_note: 'my favourite!',

      letter_sub: 'A letter has arrived for you. Tap the envelope to open it.',
      env_label: 'Open the envelope',
      env_peek: 'to Pakping ♡',
      letter_to: 'Dear lovely Pakping,',
      letter_p1: "Happy birthday! I'm so glad to have you in my life for another year. Thank you for every laugh, every kind word, and for turning ordinary days into special ones just by being there.",
      letter_p2: "May this new year of yours be as kind to you as you are to everyone around you. On tired days, rest. You don't have to be amazing all the time — being you is already the loveliest thing.",
      letter_p3: 'I hope you find good things, do what you love, and feel happy every single day.',
      letter_sign: 'With love, always<br>— the one who made this book for you',
      letter_close: 'Fold the letter away',

      balloons_sub: 'Tap a balloon to see what is hiding inside.',
      balloon_label: 'Tap balloon',
      bw1: 'smile lots',
      bw2: 'stay healthy',
      bw3: 'only good things',
      bw4: 'sweet dreams',
      bw5: 'shine bright',
      bw6: 'be so happy',
      final_msg: 'May this new year be your brightest one yet.',
      balloons_reset: 'Blow up new balloons',
      back_top: 'Back to the cover',
      footer: 'made by hand, with coloured pencils and a whole heart'
    }
  }
};
