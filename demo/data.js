// 지어낸 상담 자료. 실제 사람이나 기록이 아니다.
const DATA = {
 "/api/clients": {
  "todo": [],
  "clients": [
   {
    "id": 1,
    "dir": "2026-014_김하늘",
    "case_no": "2026-014",
    "name": "김하늘",
    "consent": {
     "녹음": true,
     "AI처리": true,
     "슈퍼비전": false,
     "동의일": "2026-12-04"
    },
    "privacy": [],
    "sessions": 3,
    "last_date": "2026-12-18",
    "risk": false,
    "unfinished": 0
   },
   {
    "id": 2,
    "dir": "2026-021_박도윤",
    "case_no": "2026-021",
    "name": "박도윤",
    "consent": {
     "녹음": true,
     "AI처리": true,
     "슈퍼비전": false,
     "동의일": "2026-12-16"
    },
    "privacy": [],
    "sessions": 1,
    "last_date": "2026-12-16",
    "risk": false,
    "unfinished": 0
   },
   {
    "id": 3,
    "dir": "2026-027_이서아",
    "case_no": "2026-027",
    "name": "이서아",
    "consent": {
     "녹음": true,
     "AI처리": true,
     "슈퍼비전": false,
     "동의일": "2026-12-17"
    },
    "privacy": [],
    "sessions": 1,
    "last_date": "2026-12-17",
    "risk": false,
    "unfinished": 0
   }
  ],
  "unfiled": 0,
  "total": 5,
  "root": "C:\\Users\\선생님\\Documents\\상담일지",
  "hwp": {
   "pending": 0,
   "busy": false,
   "reason": "",
   "failed": []
  }
 },
 "/api/sessions": [
  {
   "id": 5,
   "session_id": "1",
   "created_at": "2026-12-18T15:10:00",
   "updated_at": "2026-12-18T15:10:00",
   "title": "1회기 · 2026-12-17 · 진로를 정해야 하는데 다들 앞서가는 것 같다…",
   "title_set": false,
   "suggested_title": "1회기 · 2026-12-17 · 진로를 정해야 하는데 다들 앞서가는 것 같다…",
   "사례번호": "2026-027",
   "내담자": "이서아",
   "회기": 1,
   "상담일": "2026-12-17",
   "draft_source": "AI",
   "has_review": true,
   "cards": 1,
   "approved": 0,
   "check": 0,
   "risk": false,
   "has_audio": false,
   "job_state": null
  },
  {
   "id": 4,
   "session_id": "1",
   "created_at": "2026-12-18T15:10:00",
   "updated_at": "2026-12-18T15:10:00",
   "title": "1회기 · 2026-12-16 · 전학한 학교에서 점심시간에 혼자 있는 것이 …",
   "title_set": false,
   "suggested_title": "1회기 · 2026-12-16 · 전학한 학교에서 점심시간에 혼자 있는 것이 …",
   "사례번호": "2026-021",
   "내담자": "박도윤",
   "회기": 1,
   "상담일": "2026-12-16",
   "draft_source": "AI",
   "has_review": true,
   "cards": 1,
   "approved": 0,
   "check": 0,
   "risk": false,
   "has_audio": false,
   "job_state": null
  },
  {
   "id": 3,
   "session_id": "3",
   "created_at": "2026-12-18T15:10:00",
   "updated_at": "2026-12-18T15:10:00",
   "title": "3회기 · 2026-12-18 · 지난주 과제였던 감정 기록지를 세 번 썼고,…",
   "title_set": false,
   "suggested_title": "3회기 · 2026-12-18 · 지난주 과제였던 감정 기록지를 세 번 썼고,…",
   "사례번호": "2026-014",
   "내담자": "김하늘",
   "회기": 3,
   "상담일": "2026-12-18",
   "draft_source": "AI",
   "has_review": true,
   "cards": 7,
   "approved": 0,
   "check": 0,
   "risk": false,
   "has_audio": false,
   "job_state": null
  },
  {
   "id": 2,
   "session_id": "2",
   "created_at": "2026-12-18T15:10:00",
   "updated_at": "2026-12-18T15:10:00",
   "title": "2회기 · 2026-12-11 · 월요일 회의에서 말이 막혀서 너무 창피했다고…",
   "title_set": false,
   "suggested_title": "2회기 · 2026-12-11 · 월요일 회의에서 말이 막혀서 너무 창피했다고…",
   "사례번호": "2026-014",
   "내담자": "김하늘",
   "회기": 2,
   "상담일": "2026-12-11",
   "draft_source": "AI",
   "has_review": true,
   "cards": 4,
   "approved": 0,
   "check": 0,
   "risk": false,
   "has_audio": false,
   "job_state": null
  },
  {
   "id": 1,
   "session_id": "1",
   "created_at": "2026-12-18T15:10:00",
   "updated_at": "2026-12-18T15:10:00",
   "title": "1회기 · 2026-12-04 · 회의만 있으면 실수할까 봐 전날부터 긴장된다…",
   "title_set": false,
   "suggested_title": "1회기 · 2026-12-04 · 회의만 있으면 실수할까 봐 전날부터 긴장된다…",
   "사례번호": "2026-014",
   "내담자": "김하늘",
   "회기": 1,
   "상담일": "2026-12-04",
   "draft_source": "AI",
   "has_review": true,
   "cards": 4,
   "approved": 0,
   "check": 0,
   "risk": false,
   "has_audio": false,
   "job_state": null
  }
 ],
 "/api/templates": [
  {
   "id": "복지관_상담기록지",
   "name": "복지관 상담기록지"
  }
 ],
 "/api/clients/1/glossary": {
  "glossary": []
 },
 "/api/clients/1/brief": {
  "brief": {
   "한줄": "회의에서 실수할까 봐 긴장이 크고 잠을 잘 못 자는 분",
   "어떤사람": [
    {
     "문장": "정한 과제를 꾸준히 해 옴",
     "회기": [
      3
     ]
    },
    {
     "문장": "긴장되는 순간의 생각을 말로 옮길 수 있음",
     "회기": [
      2
     ]
    }
   ],
   "주호소": [
    {
     "문장": "회의 전날부터 긴장함",
     "회기": [
      1
     ]
    },
    {
     "문장": "잠들기 어렵고 새벽에 자주 깸",
     "회기": [
      1,
      3
     ]
    }
   ],
   "made": "2026-12-18 15:10",
   "based_on": [
    1,
    2,
    3
   ],
   "sessions": [
    1,
    2,
    3
   ],
   "edited": false
  },
  "stale": false,
  "sources": 3,
  "risks": [],
  "consent": true,
  "key_set": true
 },
 "/api/clients/1/files": {
  "folder": "C:\\Users\\선생님\\Documents\\상담일지\\2026-014_김하늘",
  "files": [
   {
    "name": "2026-014_3회기_상담일지.hwpx",
    "path": "2026-014_김하늘/2026-014_3회기_상담일지.hwpx",
    "size": 19450,
    "session_id": 3,
    "modified": "2026-12-18 15:10"
   },
   {
    "name": "2026-014_2회기_상담일지.hwpx",
    "path": "2026-014_김하늘/2026-014_2회기_상담일지.hwpx",
    "size": 19192,
    "session_id": 2,
    "modified": "2026-12-18 15:10"
   },
   {
    "name": "2026-014_1회기_상담일지.hwpx",
    "path": "2026-014_김하늘/2026-014_1회기_상담일지.hwpx",
    "size": 19186,
    "session_id": 1,
    "modified": "2026-12-18 15:10"
   }
  ]
 },
 "/api/clients/1/flow": {
  "flow": [
   {
    "id": 1,
    "회기": 1,
    "상담일": "2026-12-04",
    "title": "1회기 · 2026-12-04 · 회의만 있으면 실수할까 봐 전날부터 긴장된다…",
    "핵심": "회의 전날부터 긴장하고 잠들기 어려움을 이야기함",
    "변화": [],
    "과제": [
     "회의 긴장 줄이기를 목표로 정함"
    ],
    "목표": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "위험": 0,
    "비었음": false,
    "목표바뀜": true
   },
   {
    "id": 2,
    "회기": 2,
    "상담일": "2026-12-11",
    "title": "2회기 · 2026-12-11 · 월요일 회의에서 말이 막혀서 너무 창피했다고…",
    "핵심": "회의에서 말이 막혀 창피했던 일을 이야기함",
    "변화": [],
    "과제": [
     "감정 기록지를 써 오기로 함"
    ],
    "목표": [],
    "위험": 0,
    "비었음": false,
    "목표바뀜": false
   },
   {
    "id": 3,
    "회기": 3,
    "상담일": "2026-12-18",
    "title": "3회기 · 2026-12-18 · 지난주 과제였던 감정 기록지를 세 번 썼고,…",
    "핵심": "팀장님과의 회의 긴장과 수면을 다룸",
    "변화": [
     "지난주 과제였던 감정 기록지를 세 번 썼고, 적고 나니 마음이 좀 가라앉았다고 함."
    ],
    "과제": [
     "기록지를 이어 쓰고 잠들기 전 생각도 적기로 함"
    ],
    "목표": [],
    "위험": 0,
    "비었음": false,
    "목표바뀜": false
   }
  ]
 },
 "/api/clients/2/glossary": {
  "glossary": []
 },
 "/api/clients/2/brief": {
  "brief": null,
  "stale": false,
  "sources": 1,
  "risks": [],
  "consent": true,
  "key_set": true
 },
 "/api/clients/2/files": {
  "folder": "C:\\Users\\선생님\\Documents\\상담일지\\2026-021_박도윤",
  "files": [
   {
    "name": "2026-021_1회기_상담일지.hwpx",
    "path": "2026-021_박도윤/2026-021_1회기_상담일지.hwpx",
    "size": 19013,
    "session_id": 4,
    "modified": "2026-12-18 15:10"
   }
  ]
 },
 "/api/clients/2/flow": {
  "flow": [
   {
    "id": 4,
    "회기": 1,
    "상담일": "2026-12-16",
    "title": "1회기 · 2026-12-16 · 전학한 학교에서 점심시간에 혼자 있는 것이 …",
    "핵심": "새 학교에서 혼자 있는 시간을 이야기함",
    "변화": [],
    "과제": [],
    "목표": [],
    "위험": 0,
    "비었음": false,
    "목표바뀜": false
   }
  ]
 },
 "/api/clients/3/glossary": {
  "glossary": []
 },
 "/api/clients/3/brief": {
  "brief": null,
  "stale": false,
  "sources": 1,
  "risks": [],
  "consent": true,
  "key_set": true
 },
 "/api/clients/3/files": {
  "folder": "C:\\Users\\선생님\\Documents\\상담일지\\2026-027_이서아",
  "files": [
   {
    "name": "2026-027_1회기_상담일지.hwpx",
    "path": "2026-027_이서아/2026-027_1회기_상담일지.hwpx",
    "size": 18993,
    "session_id": 5,
    "modified": "2026-12-18 15:10"
   }
  ]
 },
 "/api/clients/3/flow": {
  "flow": [
   {
    "id": 5,
    "회기": 1,
    "상담일": "2026-12-17",
    "title": "1회기 · 2026-12-17 · 진로를 정해야 하는데 다들 앞서가는 것 같다…",
    "핵심": "진로를 정하는 부담을 이야기함",
    "변화": [],
    "과제": [],
    "목표": [],
    "위험": 0,
    "비었음": false,
    "목표바뀜": false
   }
  ]
 },
 "/api/sessions/5": {
  "file": "2026-027_이서아/2026-027_1회기_상담일지.hwpx",
  "file_name": "2026-027_1회기_상담일지.hwpx",
  "file_missing": false,
  "file_folder": "C:\\Users\\선생님\\Documents\\상담일지\\2026-027_이서아",
  "imported": 0,
  "id": 5,
  "session_id": "1",
  "title": "1회기 · 2026-12-17 · 진로를 정해야 하는데 다들 앞서가는 것 같다…",
  "created_at": "2026-12-18T15:10:00",
  "updated_at": "2026-12-18T15:10:00",
  "draft_source": "AI",
  "transcript": {
   "session_id": "1",
   "utterances": [
    {
     "id": "U001",
     "start": 10.0,
     "end": 12.5,
     "speaker": "상담자",
     "text": "요즘 가장 마음 쓰이는 일이 뭐예요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U002",
     "start": 16.0,
     "end": 19.3,
     "speaker": "내담자",
     "text": "진로를 정해야 하는데 다들 앞서가는 것 같아요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U003",
     "start": 31.0,
     "end": 33.2,
     "speaker": "상담자",
     "text": "뒤처지는 느낌이 드시는군요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    }
   ],
   "events": [
    {
     "type": "침묵후보",
     "start": 12.5,
     "end": 16.0,
     "after": "U001",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 19.3,
     "end": 31.0,
     "after": "U002",
     "near": null,
     "estimated": true,
     "confirmed": false
    }
   ]
  },
  "has_audio": false,
  "job": null,
  "stt_meta": null,
  "rec_problems": [],
  "consent": null,
  "review": {
   "cards": [
    {
     "key": "e1",
     "section": "상담내용",
     "text": "진로를 정해야 하는데 다들 앞서가는 것 같다고 함.",
     "evidence": [
      "U002"
     ],
     "origin": "AI",
     "유형": "주제진술",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    }
   ],
   "risk_candidates": [],
   "확인필요_목록": [],
   "위험논의여부": false,
   "상담목표": {
    "불러온목표": [],
    "이번회기_다룬목표": [],
    "목표수정_제안": null
   },
   "warnings": [],
   "빠진구간_확인": [],
   "위험아님": [],
   "요약": {
    "핵심": "진로를 정하는 부담을 이야기함",
    "줄": [
     {
      "갈래": "한일",
      "문장": "진로와 비교하는 마음을 이야기함",
      "원문": [
       "e1"
      ]
     }
    ],
    "바탕": {
     "e1": "진로를 정해야 하는데 다들 앞서가는 것 같다고 함."
    },
    "목표": [],
    "제외": []
   },
   "다음상담": ""
  },
  "summary": {
   "cards": 1,
   "approved": 0,
   "check": 0,
   "attention": 0
  },
  "memo": "",
  "info": {
   "사례번호": "2026-027",
   "회기": "1",
   "상담일시": "2026-12-17 14:00",
   "기록일": "2026-12-17",
   "내담자": "이서아",
   "상담자": "이봄",
   "상담장소": "상담실 2",
   "상담방법": "대면"
  },
  "auto_info": {
   "상담자": {
    "값": "이봄",
    "출처": "마지막에 적은 이름"
   }
  },
  "previous": [],
  "unapproved": 1,
  "demo_available": false,
  "settings": {
   "model": "claude-sonnet-5-5",
   "orientation": "인지행동"
  },
  "ai": {
   "key_set": true,
   "consent": true,
   "consent_where": "폴더",
   "name_ok": true,
   "names": [],
   "glossary": 0,
   "words": "",
   "masked_words": 2,
   "refined": null,
   "refine_first": false
  }
 },
 "/api/sessions/4": {
  "file": "2026-021_박도윤/2026-021_1회기_상담일지.hwpx",
  "file_name": "2026-021_1회기_상담일지.hwpx",
  "file_missing": false,
  "file_folder": "C:\\Users\\선생님\\Documents\\상담일지\\2026-021_박도윤",
  "imported": 0,
  "id": 4,
  "session_id": "1",
  "title": "1회기 · 2026-12-16 · 전학한 학교에서 점심시간에 혼자 있는 것이 …",
  "created_at": "2026-12-18T15:10:00",
  "updated_at": "2026-12-18T15:10:00",
  "draft_source": "AI",
  "transcript": {
   "session_id": "1",
   "utterances": [
    {
     "id": "U001",
     "start": 10.0,
     "end": 11.5,
     "speaker": "상담자",
     "text": "새 학교는 어떠세요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U002",
     "start": 15.0,
     "end": 17.8,
     "speaker": "내담자",
     "text": "점심시간에 혼자 있는 게 제일 힘들어요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U003",
     "start": 30.0,
     "end": 32.8,
     "speaker": "상담자",
     "text": "혼자 있는 시간이 길게 느껴지시겠어요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    }
   ],
   "events": [
    {
     "type": "침묵후보",
     "start": 11.5,
     "end": 15.0,
     "after": "U001",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 17.8,
     "end": 30.0,
     "after": "U002",
     "near": null,
     "estimated": true,
     "confirmed": false
    }
   ]
  },
  "has_audio": false,
  "job": null,
  "stt_meta": null,
  "rec_problems": [],
  "consent": null,
  "review": {
   "cards": [
    {
     "key": "d1",
     "section": "상담내용",
     "text": "전학한 학교에서 점심시간에 혼자 있는 것이 가장 힘들다고 함.",
     "evidence": [
      "U001",
      "U002"
     ],
     "origin": "AI",
     "유형": "주제진술",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    }
   ],
   "risk_candidates": [],
   "확인필요_목록": [],
   "위험논의여부": false,
   "상담목표": {
    "불러온목표": [],
    "이번회기_다룬목표": [],
    "목표수정_제안": null
   },
   "warnings": [],
   "빠진구간_확인": [],
   "위험아님": [],
   "요약": {
    "핵심": "새 학교에서 혼자 있는 시간을 이야기함",
    "줄": [
     {
      "갈래": "한일",
      "문장": "점심시간에 혼자 있는 어려움을 이야기함",
      "원문": [
       "d1"
      ]
     }
    ],
    "바탕": {
     "d1": "전학한 학교에서 점심시간에 혼자 있는 것이 가장 힘들다고 함."
    },
    "목표": [],
    "제외": []
   },
   "다음상담": ""
  },
  "summary": {
   "cards": 1,
   "approved": 0,
   "check": 0,
   "attention": 0
  },
  "memo": "",
  "info": {
   "사례번호": "2026-021",
   "회기": "1",
   "상담일시": "2026-12-16 14:00",
   "기록일": "2026-12-16",
   "내담자": "박도윤",
   "상담자": "이봄",
   "상담장소": "상담실 2",
   "상담방법": "대면"
  },
  "auto_info": {
   "상담자": {
    "값": "이봄",
    "출처": "마지막에 적은 이름"
   }
  },
  "previous": [],
  "unapproved": 1,
  "demo_available": false,
  "settings": {
   "model": "claude-sonnet-5-5",
   "orientation": "인지행동"
  },
  "ai": {
   "key_set": true,
   "consent": true,
   "consent_where": "폴더",
   "name_ok": true,
   "names": [],
   "glossary": 0,
   "words": "",
   "masked_words": 2,
   "refined": null,
   "refine_first": false
  }
 },
 "/api/sessions/3": {
  "file": "2026-014_김하늘/2026-014_3회기_상담일지.hwpx",
  "file_name": "2026-014_3회기_상담일지.hwpx",
  "file_missing": false,
  "file_folder": "C:\\Users\\선생님\\Documents\\상담일지\\2026-014_김하늘",
  "imported": 0,
  "id": 3,
  "session_id": "3",
  "title": "3회기 · 2026-12-18 · 지난주 과제였던 감정 기록지를 세 번 썼고,…",
  "created_at": "2026-12-18T15:10:00",
  "updated_at": "2026-12-18T15:10:00",
  "draft_source": "AI",
  "transcript": {
   "session_id": "3",
   "utterances": [
    {
     "id": "U001",
     "start": 9.0,
     "end": 10.8,
     "speaker": "상담자",
     "text": "한 주 어떻게 지내셨어요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U002",
     "start": 14.0,
     "end": 18.7,
     "speaker": "내담자",
     "text": "회사 사람들 때문에 스트레스를 엄청 받았어요. 팀장님이 특히요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U003",
     "start": 30.0,
     "end": 32.3,
     "speaker": "상담자",
     "text": "팀장님과 어떤 일이 있으셨어요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U004",
     "start": 37.0,
     "end": 41.0,
     "speaker": "내담자",
     "text": "회의 때 제 말을 자꾸 끊으세요. 그러면 머리가 하얘져요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U005",
     "start": 52.0,
     "end": 54.7,
     "speaker": "상담자",
     "text": "말이 끊기면 머리가 하얘지시는군요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U006",
     "start": 60.0,
     "end": 62.5,
     "speaker": "내담자",
     "text": "네. 집에 와도 그 생각이 안 멈춰요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U007",
     "start": 72.0,
     "end": 73.5,
     "speaker": "상담자",
     "text": "잠은 좀 주무셨어요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U008",
     "start": 78.0,
     "end": 80.3,
     "speaker": "내담자",
     "text": "네 시간쯤요. 새벽에 자꾸 깨요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U009",
     "start": 91.0,
     "end": 93.0,
     "speaker": "상담자",
     "text": "감정 기록지는 어떠셨어요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U010",
     "start": 98.0,
     "end": 101.8,
     "speaker": "내담자",
     "text": "세 번 썼어요. 적고 나니까 마음이 좀 가라앉더라고요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U011",
     "start": 112.0,
     "end": 115.2,
     "speaker": "상담자",
     "text": "스스로 가라앉히는 방법을 하나 찾으셨네요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U012",
     "start": 120.0,
     "end": 122.8,
     "speaker": "내담자",
     "text": "그런 것 같아요. 다음 주에도 써 볼게요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U013",
     "start": 130.0,
     "end": 134.5,
     "speaker": "상담자",
     "text": "좋습니다. 잠들기 전에 어떤 생각이 드는지도 함께 적어 볼까요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U014",
     "start": 138.0,
     "end": 139.2,
     "speaker": "내담자",
     "text": "네, 해 볼게요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    }
   ],
   "events": [
    {
     "type": "침묵후보",
     "start": 10.8,
     "end": 14.0,
     "after": "U001",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 18.7,
     "end": 30.0,
     "after": "U002",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 32.3,
     "end": 37.0,
     "after": "U003",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 41.0,
     "end": 52.0,
     "after": "U004",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 54.7,
     "end": 60.0,
     "after": "U005",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 62.5,
     "end": 72.0,
     "after": "U006",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 73.5,
     "end": 78.0,
     "after": "U007",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 80.3,
     "end": 91.0,
     "after": "U008",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 93.0,
     "end": 98.0,
     "after": "U009",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 101.8,
     "end": 112.0,
     "after": "U010",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 115.2,
     "end": 120.0,
     "after": "U011",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 122.8,
     "end": 130.0,
     "after": "U012",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 134.5,
     "end": 138.0,
     "after": "U013",
     "near": null,
     "estimated": true,
     "confirmed": false
    }
   ]
  },
  "has_audio": false,
  "job": null,
  "stt_meta": null,
  "rec_problems": [],
  "consent": null,
  "review": {
   "cards": [
    {
     "key": "c1",
     "section": "상담내용",
     "text": "지난주 과제였던 감정 기록지를 세 번 썼고, 적고 나니 마음이 좀 가라앉았다고 함.",
     "evidence": [
      "U010"
     ],
     "origin": "AI",
     "유형": "회기간변화",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "c2",
     "section": "상담내용",
     "text": "회사 사람들, 특히 팀장님 때문에 스트레스를 엄청 받았다고 얘기함.",
     "evidence": [
      "U002"
     ],
     "origin": "AI",
     "유형": "주제진술",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "c3",
     "section": "상담내용",
     "text": "회의 때 팀장님이 말을 자꾸 끊어서 머리가 하얘진다고 하며, 집에 와도 그 생각이 안 멈춘다고 함.",
     "evidence": [
      "U004",
      "U006"
     ],
     "origin": "AI",
     "유형": "주제진술",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "c4",
     "section": "상담내용",
     "text": "네 시간쯤 자고 새벽에 자꾸 깬다고 함.",
     "evidence": [
      "U008"
     ],
     "origin": "AI",
     "유형": "주제진술",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "c5",
     "section": "상담내용",
     "text": "다음 주에도 기록지를 쓰고, 잠들기 전에 드는 생각도 함께 적어 보기로 함.",
     "evidence": [
      "U012",
      "U013",
      "U014"
     ],
     "origin": "AI",
     "유형": "마무리",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "c6",
     "section": "상담자의견",
     "text": "회의에서 말이 끊기는 경험이 긴장을 키우고, 잠에까지 영향을 엄청 주는 것으로 보임.",
     "evidence": [
      "U004",
      "U006",
      "U008"
     ],
     "origin": "AI",
     "유형": null,
     "개입분류": [],
     "요소": "이해",
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "c7",
     "section": "상담자의견",
     "text": "잠들기 전에 드는 생각을 다음 회기에 함께 살펴볼 계획임.",
     "evidence": [
      "U013"
     ],
     "origin": "AI",
     "유형": null,
     "개입분류": [],
     "요소": "계획",
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    }
   ],
   "risk_candidates": [],
   "확인필요_목록": [],
   "위험논의여부": false,
   "상담목표": {
    "불러온목표": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "이번회기_다룬목표": [
     0
    ],
    "목표수정_제안": null
   },
   "warnings": [],
   "빠진구간_확인": [],
   "위험아님": [],
   "요약": {
    "핵심": "팀장님과의 회의 긴장과 수면을 다룸",
    "줄": [
     {
      "갈래": "한일",
      "문장": "감정 기록지를 세 번 써 옴",
      "원문": [
       "c1"
      ]
     },
     {
      "갈래": "한일",
      "문장": "회의에서 말이 끊기는 일과 그 뒤의 생각을 이야기함",
      "원문": [
       "c2",
       "c3"
      ]
     },
     {
      "갈래": "한일",
      "문장": "새벽에 자꾸 깨는 잠을 이야기함",
      "원문": [
       "c4"
      ]
     },
     {
      "갈래": "이해",
      "문장": "회의에서의 긴장이 잠에도 영향을 주는 것으로 봄",
      "원문": [
       "c6"
      ]
     },
     {
      "갈래": "다음",
      "문장": "기록지를 이어 쓰고 잠들기 전 생각도 적기로 함",
      "원문": [
       "c5",
       "c7"
      ]
     }
    ],
    "바탕": {
     "c1": "지난주 과제였던 감정 기록지를 세 번 썼고, 적고 나니 마음이 좀 가라앉았다고 함.",
     "c2": "회사 사람들, 특히 팀장님 때문에 스트레스를 엄청 받았다고 얘기함.",
     "c3": "회의 때 팀장님이 말을 자꾸 끊어서 머리가 하얘진다고 하며, 집에 와도 그 생각이 안 멈춘다고 함.",
     "c4": "네 시간쯤 자고 새벽에 자꾸 깬다고 함.",
     "c5": "다음 주에도 기록지를 쓰고, 잠들기 전에 드는 생각도 함께 적어 보기로 함.",
     "c6": "회의에서 말이 끊기는 경험이 긴장을 키우고, 잠에까지 영향을 엄청 주는 것으로 보임.",
     "c7": "잠들기 전에 드는 생각을 다음 회기에 함께 살펴볼 계획임."
    },
    "목표": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "제외": []
   },
   "다음상담": ""
  },
  "summary": {
   "cards": 7,
   "approved": 0,
   "check": 0,
   "attention": 0
  },
  "memo": "",
  "info": {
   "사례번호": "2026-014",
   "회기": "3",
   "상담일시": "2026-12-18 14:00",
   "기록일": "2026-12-18",
   "내담자": "김하늘",
   "상담자": "이봄",
   "상담장소": "상담실 2",
   "상담방법": "대면"
  },
  "auto_info": {
   "상담자": {
    "값": "이봄",
    "출처": "지난 회기"
   },
   "상담장소": {
    "값": "상담실 2",
    "출처": "지난 회기"
   },
   "상담방법": {
    "값": "대면",
    "출처": "지난 회기"
   }
  },
  "previous": [
   {
    "id": 1,
    "session_id": "1",
    "회기": 1,
    "상담일시": "2026-12-04 14:00",
    "상담자": "이봄",
    "goals": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "tasks": [
     "회의에서 느끼는 긴장을 줄이는 것을 상담목표로 정함."
    ],
    "plans": [],
    "risks": []
   },
   {
    "id": 2,
    "session_id": "2",
    "회기": 2,
    "상담일시": "2026-12-11 14:00",
    "상담자": "이봄",
    "goals": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "tasks": [
     "긴장될 때마다 감정 기록지를 짧게 써 오기로 함."
    ],
    "plans": [],
    "risks": []
   }
  ],
  "unapproved": 7,
  "demo_available": false,
  "settings": {
   "model": "claude-sonnet-5-5",
   "orientation": "인지행동"
  },
  "ai": {
   "key_set": true,
   "consent": true,
   "consent_where": "폴더",
   "name_ok": true,
   "names": [],
   "glossary": 0,
   "words": "",
   "masked_words": 2,
   "refined": null,
   "refine_first": false
  }
 },
 "/api/sessions/2": {
  "file": "2026-014_김하늘/2026-014_2회기_상담일지.hwpx",
  "file_name": "2026-014_2회기_상담일지.hwpx",
  "file_missing": false,
  "file_folder": "C:\\Users\\선생님\\Documents\\상담일지\\2026-014_김하늘",
  "imported": 0,
  "id": 2,
  "session_id": "2",
  "title": "2회기 · 2026-12-11 · 월요일 회의에서 말이 막혀서 너무 창피했다고…",
  "created_at": "2026-12-18T15:10:00",
  "updated_at": "2026-12-18T15:10:00",
  "draft_source": "AI",
  "transcript": {
   "session_id": "2",
   "utterances": [
    {
     "id": "U001",
     "start": 8.0,
     "end": 9.8,
     "speaker": "상담자",
     "text": "한 주 어떻게 지내셨어요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U002",
     "start": 13.0,
     "end": 16.3,
     "speaker": "내담자",
     "text": "월요일 회의에서 말이 막혀서 너무 창피했어요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U003",
     "start": 27.0,
     "end": 29.3,
     "speaker": "상담자",
     "text": "그 순간에 어떤 생각이 드셨어요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U004",
     "start": 34.0,
     "end": 36.5,
     "speaker": "내담자",
     "text": "다들 저를 한심하게 볼 것 같았어요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U005",
     "start": 49.0,
     "end": 53.3,
     "speaker": "상담자",
     "text": "그런 마음이 드셨군요. 긴장되는 순간을 적어 보면 어떨까요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U006",
     "start": 58.0,
     "end": 60.3,
     "speaker": "내담자",
     "text": "감정 기록지요? 한번 써 볼게요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U007",
     "start": 70.0,
     "end": 73.2,
     "speaker": "상담자",
     "text": "네, 긴장될 때마다 짧게 적어 오시면 됩니다.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    }
   ],
   "events": [
    {
     "type": "침묵후보",
     "start": 9.8,
     "end": 13.0,
     "after": "U001",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 16.3,
     "end": 27.0,
     "after": "U002",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 29.3,
     "end": 34.0,
     "after": "U003",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 36.5,
     "end": 49.0,
     "after": "U004",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 53.3,
     "end": 58.0,
     "after": "U005",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 60.3,
     "end": 70.0,
     "after": "U006",
     "near": null,
     "estimated": true,
     "confirmed": false
    }
   ]
  },
  "has_audio": false,
  "job": null,
  "stt_meta": null,
  "rec_problems": [],
  "consent": null,
  "review": {
   "cards": [
    {
     "key": "b1",
     "section": "상담내용",
     "text": "월요일 회의에서 말이 막혀서 너무 창피했다고 함.",
     "evidence": [
      "U002"
     ],
     "origin": "AI",
     "유형": "주제진술",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "b2",
     "section": "상담내용",
     "text": "다들 자신을 한심하게 볼 것 같았다고 이야기함.",
     "evidence": [
      "U004"
     ],
     "origin": "AI",
     "유형": "주제진술",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "b3",
     "section": "상담내용",
     "text": "긴장될 때마다 감정 기록지를 짧게 써 오기로 함.",
     "evidence": [
      "U005",
      "U006",
      "U007"
     ],
     "origin": "AI",
     "유형": "마무리",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "b4",
     "section": "상담자의견",
     "text": "긴장되는 순간의 생각을 스스로 말로 옮기기 시작함.",
     "evidence": [
      "U004"
     ],
     "origin": "AI",
     "유형": null,
     "개입분류": [],
     "요소": "이해",
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    }
   ],
   "risk_candidates": [],
   "확인필요_목록": [],
   "위험논의여부": false,
   "상담목표": {
    "불러온목표": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "이번회기_다룬목표": [
     0
    ],
    "목표수정_제안": null
   },
   "warnings": [],
   "빠진구간_확인": [],
   "위험아님": [],
   "요약": {
    "핵심": "회의에서 말이 막혀 창피했던 일을 이야기함",
    "줄": [
     {
      "갈래": "한일",
      "문장": "회의에서 말이 막혔던 일과 그때 든 생각을 이야기함",
      "원문": [
       "b1",
       "b2"
      ]
     },
     {
      "갈래": "이해",
      "문장": "긴장되는 순간의 생각을 말로 옮기기 시작함",
      "원문": [
       "b4"
      ]
     },
     {
      "갈래": "다음",
      "문장": "감정 기록지를 써 오기로 함",
      "원문": [
       "b3"
      ]
     }
    ],
    "바탕": {
     "b1": "월요일 회의에서 말이 막혀서 너무 창피했다고 함.",
     "b2": "다들 자신을 한심하게 볼 것 같았다고 이야기함.",
     "b3": "긴장될 때마다 감정 기록지를 짧게 써 오기로 함.",
     "b4": "긴장되는 순간의 생각을 스스로 말로 옮기기 시작함."
    },
    "목표": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "제외": []
   },
   "다음상담": ""
  },
  "summary": {
   "cards": 4,
   "approved": 0,
   "check": 0,
   "attention": 0
  },
  "memo": "",
  "info": {
   "사례번호": "2026-014",
   "회기": "2",
   "상담일시": "2026-12-11 14:00",
   "기록일": "2026-12-11",
   "내담자": "김하늘",
   "상담자": "이봄",
   "상담장소": "상담실 2",
   "상담방법": "대면"
  },
  "auto_info": {
   "상담자": {
    "값": "이봄",
    "출처": "지난 회기"
   },
   "상담장소": {
    "값": "상담실 2",
    "출처": "지난 회기"
   },
   "상담방법": {
    "값": "대면",
    "출처": "지난 회기"
   }
  },
  "previous": [
   {
    "id": 1,
    "session_id": "1",
    "회기": 1,
    "상담일시": "2026-12-04 14:00",
    "상담자": "이봄",
    "goals": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "tasks": [
     "회의에서 느끼는 긴장을 줄이는 것을 상담목표로 정함."
    ],
    "plans": [],
    "risks": []
   }
  ],
  "unapproved": 4,
  "demo_available": false,
  "settings": {
   "model": "claude-sonnet-5-5",
   "orientation": "인지행동"
  },
  "ai": {
   "key_set": true,
   "consent": true,
   "consent_where": "폴더",
   "name_ok": true,
   "names": [],
   "glossary": 0,
   "words": "",
   "masked_words": 2,
   "refined": null,
   "refine_first": false
  }
 },
 "/api/sessions/1": {
  "file": "2026-014_김하늘/2026-014_1회기_상담일지.hwpx",
  "file_name": "2026-014_1회기_상담일지.hwpx",
  "file_missing": false,
  "file_folder": "C:\\Users\\선생님\\Documents\\상담일지\\2026-014_김하늘",
  "imported": 0,
  "id": 1,
  "session_id": "1",
  "title": "1회기 · 2026-12-04 · 회의만 있으면 실수할까 봐 전날부터 긴장된다…",
  "created_at": "2026-12-18T15:10:00",
  "updated_at": "2026-12-18T15:10:00",
  "draft_source": "AI",
  "transcript": {
   "session_id": "1",
   "utterances": [
    {
     "id": "U001",
     "start": 10.0,
     "end": 12.0,
     "speaker": "상담자",
     "text": "어떤 일로 오시게 되셨어요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U002",
     "start": 16.0,
     "end": 19.3,
     "speaker": "내담자",
     "text": "회의만 있으면 실수할까 봐 전날부터 긴장돼요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U003",
     "start": 31.0,
     "end": 33.7,
     "speaker": "상담자",
     "text": "전날부터요. 그럴 때 몸은 어떠세요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U004",
     "start": 38.0,
     "end": 41.5,
     "speaker": "내담자",
     "text": "가슴이 뛰고, 누워도 두 시간은 지나야 잠들어요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U005",
     "start": 55.0,
     "end": 57.3,
     "speaker": "상담자",
     "text": "잠들기까지 많이 힘드시겠어요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U006",
     "start": 62.0,
     "end": 64.7,
     "speaker": "내담자",
     "text": "네. 회의에서 덜 긴장하면 좋겠어요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U007",
     "start": 75.0,
     "end": 79.0,
     "speaker": "상담자",
     "text": "그럼 회의에서 느끼는 긴장을 줄이는 걸 목표로 해 볼까요?",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    },
    {
     "id": "U008",
     "start": 82.0,
     "end": 83.0,
     "speaker": "내담자",
     "text": "네, 좋아요.",
     "voice": null,
     "end_estimated": true,
     "unsure": [],
     "hard": false,
     "edited": false,
     "speaker_edited": false,
     "ai_text": false,
     "ai_speaker": false,
     "original_text": null,
     "original_speaker": null
    }
   ],
   "events": [
    {
     "type": "침묵후보",
     "start": 12.0,
     "end": 16.0,
     "after": "U001",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 19.3,
     "end": 31.0,
     "after": "U002",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 33.7,
     "end": 38.0,
     "after": "U003",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 41.5,
     "end": 55.0,
     "after": "U004",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 57.3,
     "end": 62.0,
     "after": "U005",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 64.7,
     "end": 75.0,
     "after": "U006",
     "near": null,
     "estimated": true,
     "confirmed": false
    },
    {
     "type": "침묵후보",
     "start": 79.0,
     "end": 82.0,
     "after": "U007",
     "near": null,
     "estimated": true,
     "confirmed": false
    }
   ]
  },
  "has_audio": false,
  "job": null,
  "stt_meta": null,
  "rec_problems": [],
  "consent": null,
  "review": {
   "cards": [
    {
     "key": "a1",
     "section": "상담내용",
     "text": "회의만 있으면 실수할까 봐 전날부터 긴장된다고 함.",
     "evidence": [
      "U002"
     ],
     "origin": "AI",
     "유형": "주제진술",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "a2",
     "section": "상담내용",
     "text": "가슴이 뛰고, 누워도 두 시간은 지나야 잠든다고 함.",
     "evidence": [
      "U004"
     ],
     "origin": "AI",
     "유형": "주제진술",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "a3",
     "section": "상담내용",
     "text": "회의에서 느끼는 긴장을 줄이는 것을 상담목표로 정함.",
     "evidence": [
      "U006",
      "U007",
      "U008"
     ],
     "origin": "AI",
     "유형": "마무리",
     "개입분류": [],
     "요소": null,
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    },
    {
     "key": "a4",
     "section": "상담자의견",
     "text": "실수에 대한 걱정이 잠드는 일에도 영향을 주는 것으로 보임.",
     "evidence": [
      "U002",
      "U004"
     ],
     "origin": "AI",
     "유형": null,
     "개입분류": [],
     "요소": "이해",
     "가설": false,
     "확인필요": null,
     "주제": null,
     "목표": [],
     "발화": null,
     "확인발화": [],
     "확인요약": null,
     "check_status": "근거확인",
     "check_messages": [],
     "missing_ids": [],
     "mismatched_quotes": [],
     "edited": false,
     "approved": false,
     "deleted": false
    }
   ],
   "risk_candidates": [],
   "확인필요_목록": [],
   "위험논의여부": false,
   "상담목표": {
    "불러온목표": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "이번회기_다룬목표": [
     0
    ],
    "목표수정_제안": null
   },
   "warnings": [],
   "빠진구간_확인": [],
   "위험아님": [],
   "요약": {
    "핵심": "회의 전날부터 긴장하고 잠들기 어려움을 이야기함",
    "줄": [
     {
      "갈래": "한일",
      "문장": "회의 전날의 긴장과 잠들기 어려움을 이야기함",
      "원문": [
       "a1",
       "a2"
      ]
     },
     {
      "갈래": "이해",
      "문장": "실수 걱정이 잠에도 영향을 주는 것으로 봄",
      "원문": [
       "a4"
      ]
     },
     {
      "갈래": "다음",
      "문장": "회의 긴장 줄이기를 목표로 정함",
      "원문": [
       "a3"
      ]
     }
    ],
    "바탕": {
     "a1": "회의만 있으면 실수할까 봐 전날부터 긴장된다고 함.",
     "a2": "가슴이 뛰고, 누워도 두 시간은 지나야 잠든다고 함.",
     "a3": "회의에서 느끼는 긴장을 줄이는 것을 상담목표로 정함.",
     "a4": "실수에 대한 걱정이 잠드는 일에도 영향을 주는 것으로 보임."
    },
    "목표": [
     "회의에서 느끼는 긴장 줄이기"
    ],
    "제외": []
   },
   "다음상담": ""
  },
  "summary": {
   "cards": 4,
   "approved": 0,
   "check": 0,
   "attention": 0
  },
  "memo": "",
  "info": {
   "사례번호": "2026-014",
   "회기": "1",
   "상담일시": "2026-12-04 14:00",
   "기록일": "2026-12-04",
   "내담자": "김하늘",
   "상담자": "이봄",
   "상담장소": "상담실 2",
   "상담방법": "대면"
  },
  "auto_info": {},
  "previous": [],
  "unapproved": 4,
  "demo_available": false,
  "settings": {
   "model": "claude-sonnet-5-5",
   "orientation": "인지행동"
  },
  "ai": {
   "key_set": true,
   "consent": true,
   "consent_where": "폴더",
   "name_ok": true,
   "names": [],
   "glossary": 0,
   "words": "",
   "masked_words": 2,
   "refined": null,
   "refine_first": false
  }
 },
 "/api/voiceprint": {
  "registered": false,
  "stale": false
 },
 "/api/settings/ai": {
  "key_set": true,
  "model": "claude-sonnet-5-5",
  "effort": "high",
  "recent": []
 },
 "/api/settings/records": {
  "path": "C:\\Users\\선생님\\Documents\\상담일지",
  "custom": true
 },
 "/api/settings/style": {
  "on": true,
  "examples": [],
  "max": 3,
  "limit": 1000,
  "voice": [],
  "habits": []
 },
 "/api/learned": {
  "text": "[상담일지 작성 보조 개선 자료]\n버전 0.3.0 · 만든 날 2026-12-20\n문장과 이름은 들어 있지 않습니다. 보내기 전에 빼고 싶은 줄은 지워 주세요.\n\n(아직 모인 것이 없습니다)",
  "count": 0,
  "total": 0,
  "send_to": ""
 },
 "/api/learned/nudge": {
  "count": 0,
  "show": false
 },
 "/api/report": {
  "on": true,
  "key_set": true,
  "pending": 0,
  "sent": 0,
  "last_error": "",
  "hide": [
   "김하늘",
   "박도윤",
   "이서아",
   "이봄"
  ]
 },
 "/api/guide": {
  "seen": true
 }
};
const NEWS = {
 "version": "0.3.0",
 "date": "2026-12-20",
 "news": [
  {
   "version": "0.3.0",
   "date": "2026-12-20",
   "notes": [
    "처음 켜면 쓰는 법 안내가 나옵니다 (설정에서 다시 볼 수 있습니다)",
    "화면을 네모로 둘러 AI 도움을 받거나 의견을 보낼 수 있습니다",
    "회기 번호가 상담 날짜 순서대로 저절로 매겨집니다",
    "한글(HWP)·워드 축어록과 클로바노트 파일도 읽습니다",
    "켜 두면 새 버전을 스스로 확인해 알려 드립니다"
   ]
  }
 ]
};
