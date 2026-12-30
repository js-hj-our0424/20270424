// 날짜와 시간은 한국 시간 기준입니다.
const wedding = {
  // wwwroot 기준 사진 경로를 순서대로 최대 16개 입력합니다.
  music: 'spring.mp3?v=2', // wwwroot 안의 음원 파일 경로. 비워두면 재생 버튼 숨김
  gallery: [
    {src:'sunset.jpg',comment:'테스트',position:'56% center',portraitCrop:true},
    {src:'april.jpg'},
    // {src:'photos/01.jpg',date:'YYYY. MM. DD',comment:'사진에 남길 한 줄'},
    // 'photos/01.jpg', 'photos/02.jpg',
  ],
  naverMapClientId: 'w463s7a66p', // 네이버 클라우드 Maps의 공개 Client ID
  coverPhoto: 'sunset.jpg', // 봉투 안에 넣을 세로 사진
  calendarPhoto: 'april.jpg', // 사진을 wwwroot에 넣고 파일명을 입력하세요.
  groom: '오정석',
  groomBaptism: '프란치스코',
  groomParents: '오삼룡 · 박인선',
  brideParents: '故정윤상 · 정미향',
  bride: '정혜정',
  brideBaptism: '클라라',
  date: '2027-04-24',
  time: '13:00',
  durationMinutes: 60,
  destination: {lat:37.371742, lng:126.663646, name:'인천가톨릭대학교 성 김대건 성당'},
  // 공개에 동의한 번호만 입력하세요. 빈 번호는 표시하지 않습니다.
  contacts: [
    // 공개용 연락처와 축의금 계좌 정보를 입력하세요.
    {role:'groom',label:'신랑 오정석',phone:'010-9872-7209',bank:'새마을금고',account:'9003302310754',holder:'오정석'},
    {role:'bride',label:'신부 정혜정',phone:'010-6384-4829',bank:'신한은행',account:'110502230691',holder:'정혜정'},
    {role:'groomFather',label:'신랑 아버지 오삼룡',phone:'010-3741-7209',bank:'우리은행',account:'063-189286-02-101',holder:'오삼룡'},
    {role:'groomMother',label:'신랑 어머니 박인선',phone:'010-8632-7209',bank:'국민은행',account:'520725-01-118807',holder:'박인선'},
    {role:'brideMother',label:'신부 어머니 정미향',phone:'010-2959-1185',bank:'국민은행',account:'641302-01-163750',holder:'정미향'}
  ],
  venue: '인천가톨릭대학교 송도국제캠퍼스 성 김대건 성당 대성전',
  address: '인천광역시 연수구 송도문화로120번길 20 (송도동)',
  coverCaption: '각자의 세상에서 살아가던 두 사람이 어느 날 만나 평생의 짝꿍이 되기로 했습니다.\n앞으로 함께 만들어 갈 날들을 기대하며 여러분을 초대합니다.\n저희의 새로운 시작을 따뜻한 마음으로 축복해 주세요' // 첫 카드 하단 문구
};


