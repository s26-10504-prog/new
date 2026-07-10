const express = require('express');
const { MongoClient } = require('mongodb');

const app = express();
const PORT = 3000;

// 1. MongoDB 연결 설정 (본인의 환경에 맞게 URI를 수정하세요)
const MONGO_URI = 'mongodb+srv://s2610504_db_user:LZVgkuT6RqjXstmG@cluster0.khfpask.mongodb.net/?appName=Cluster0'; 
const DB_NAME = 'test_db';
const COLLECTION_NAME = 'messages';

let db, collection;

// 미들웨어 설정 (폼 데이터 및 JSON 파싱, 기본 HTML 출력을 위한 설정)
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// MongoDB 연결 함수
async function connectDB() {
    try {
        const client = await MongoClient.connect(MONGO_URI);
        db = client.db(DB_NAME);
        collection = db.collection(COLLECTION_NAME);
        console.log('✅ MongoDB 연결 성공!');
    } catch (error) {
        console.error('❌ MongoDB 연결 실패:', error);
        process.exit(1);
    }
}

// 2. 라우터 설정 (단일 파일이므로 HTML도 인라인으로 처리합니다)
app.get('/', async (req, res) => {
    try {
        // 데이터베이스에서 전체 데이터 조회
        const dataList = await collection.find({}).sort({ _id: -1 }).toArray();

        // 화면에 보여줄 HTML 생성
        let html = `
            <!DOCTYPE html>
            <html lang="ko">
            <head>
                <meta charset="UTF-8">
                <title>MongoDB 테스트 웹사이트</title>
                <style>
                    body { font-family: sans-serif; max-width: 600px; margin: 50px auto; padding: 20px; line-height: 1.6; }
                    form { background: #f4f4f4; padding: 20px; border-radius: 5px; margin-bottom: 20px; }
                    input, textarea { width: 100%; padding: 8px; margin-bottom: 10px; box-sizing: border-box; }
                    button { background: #007BFF; color: white; padding: 10px 15px; border: none; border-radius: 3px; cursor: pointer; }
                    .card { border: 1px solid #ddd; padding: 15px; margin-bottom: 10px; border-radius: 5px; background: #fff; }
                    .date { font-size: 0.8rem; color: #888; }
                </style>
            </head>
            <body>
                <h2>📝 MongoDB 연동 테스트 방명록</h2>
                
                <form action="/add" method="POST">
                    <label>작성자:</label>
                    <input type="text" name="name" required placeholder="이름을 입력하세요">
                    <label>메시지:</label>
                    <textarea name="message" required placeholder="내용을 입력하세요"></textarea>
                    <button type="submit">저장하기</button>
                </form>

                <h2>저장된 메시지 목록</h2>
                <div>
        `;

        if (dataList.length === 0) {
            html += `<p>아직 등록된 메시지가 없습니다.</p>`;
        } else {
            dataList.forEach(item => {
                html += `
                    <div class="card">
                        <strong>${item.name}</strong>: ${item.message}
                        <div class="date">${item.createdAt ? new Date(item.createdAt).toLocaleString() : ''}</div>
                    </div>
                `;
            });
        }

        html += `
                </div>
            </body>
            </html>
        `;
        res.send(html);
    } catch (error) {
        res.status(500).send('데이터를 불러오는 중 오류가 발생했습니다.');
    }
});

// 데이터 추가 API
app.post('/add', async (req, res) => {
    const { name, message } = req.body;
    try {
        // MongoDB에 데이터 삽입 (Insert)
        await collection.insertOne({
            name,
            message,
            createdAt: new Date()
        });
        // 저장 후 메인 페이지로 리다이렉트
        res.redirect('/');
    } catch (error) {
        res.status(500).send('데이터 저장 중 오류가 발생했습니다.');
    }
});

// 서버 실행 및 DB 연결
app.listen(PORT, async () => {
    await connectDB();
    console.log(`🚀 서버가 실행되었습니다: http://localhost:${PORT}`);
});