# 云侧服务，用于模拟音频数据
from http.server import HTTPServer, BaseHTTPRequestHandler
import json

# 模拟音频数据
mock_audio_data = {
    "columns": [
        {
            "id": "news",
            "name": "早间新闻播报",
            "items": [
                {
                    "id": "news1",
                    "title": "2026年2月12日早间新闻",
                    "subtitle": "新闻播客",
                    "url": "https://example.com/audio/news1.mp3",
                    "text": "今天是2026年2月12日，星期三。欢迎收听早间新闻播报。首先来看国内新闻。据国家统计局最新数据，2026年1月份，全国居民消费价格同比上涨1.5%，涨幅比上月回落0.2个百分点。其中，食品价格上涨2.6%，非食品价格上涨1.2%。接下来看国际新闻。美国商务部最新数据显示，2025年第四季度，美国GDP环比折年率增长2.8%，高于市场预期的2.5%。最后看体育新闻。2026年世界杯预选赛亚洲区12强赛，中国国家队主场对阵日本国家队，最终以1比0战胜对手，取得开门红。"
                },
                {
                    "id": "news2",
                    "title": "2026年2月11日早间新闻",
                    "subtitle": "新闻播客",
                    "url": "https://example.com/audio/news2.mp3",
                    "text": "今天是2026年2月11日，星期二。欢迎收听早间新闻播报。首先来看国际新闻。联合国秘书长古特雷斯昨日表示，全球气候变化形势依然严峻，各国需要加强合作，共同应对。接下来看国内新闻。交通运输部最新数据显示，2026年春节假期，全国铁路、公路、水路、民航发送旅客总量达到2.1亿人次，同比增长12.5%。最后看科技新闻。中国科学院宣布，我国科学家在量子计算领域取得重大突破，成功构建了66比特量子计算原型机。"
                },
                {
                    "id": "news3",
                    "title": "2026年2月10日早间新闻",
                    "subtitle": "新闻播客",
                    "url": "https://example.com/audio/news3.mp3",
                    "text": "今天是2026年2月10日，星期一。欢迎收听早间新闻播报。首先来看财经新闻。上证指数昨日收盘上涨0.8%，报收于3652.8点。深证成指上涨1.2%，报收于12896.5点。创业板指上涨1.5%，报收于2567.3点。接下来看社会新闻。教育部发布通知，要求各地中小学加强学生体育锻炼，确保学生每天校内体育活动时间不少于1小时。最后看文化新闻。第32届中国电影金鸡奖昨日揭晓，电影《流浪地球3》获得最佳故事片奖，导演郭帆获得最佳导演奖。"
                }
            ]
        },
        {
            "id": "audio_book",
            "name": "有声小说",
            "items": [
                {
                    "id": "book1",
                    "title": "三体 第一章",
                    "subtitle": "科幻小说",
                    "url": "https://example.com/audio/book1.mp3",
                    "text": "叶文洁没有想到，她会以这样的方式离开这个世界。当她被带上那辆黑色的轿车时，她的心情平静得像一潭死水。她知道，自己的生命已经走到了尽头，但她并不害怕，反而感到一种解脱。她想起了自己的父亲，想起了红岸基地，想起了那个来自三体世界的信号。她知道，自己的选择改变了整个人类的命运，但她并不后悔。她相信，这是人类文明必须经历的考验，只有通过这个考验，人类才能真正成长。当轿车缓缓驶入一片树林时，她闭上了眼睛，等待着命运的审判。"
                },
                {
                    "id": "book2",
                    "title": "三体 第二章",
                    "subtitle": "科幻小说",
                    "url": "https://example.com/audio/book2.mp3",
                    "text": "汪淼是一位纳米材料科学家，他的研究成果在国际上享有盛誉。然而，最近他却遇到了一些奇怪的事情。他的相机里总是出现一些倒计时的数字，这些数字精确到秒，并且一直在减少。他的眼前也会时不时地出现这些数字，无论他走到哪里，这些数字都会跟着他。他去看了医生，医生说他没有任何问题，可能是压力太大导致的幻觉。但汪淼知道，这不是幻觉，这是真实存在的。他开始调查这些数字的来源，最终发现，这些数字与一个叫做\"科学边界\"的组织有关。"
                },
                {
                    "id": "book3",
                    "title": "三体 第三章",
                    "subtitle": "科幻小说",
                    "url": "https://example.com/audio/book3.mp3",
                    "text": "史强是一名警察，他被上级指派保护汪淼。他虽然看起来粗犷，但实际上非常细心。他很快就发现，汪淼的处境比他想象的还要危险。不仅有\"科学边界\"组织的人在跟踪汪淼，还有一些不明身份的人在监视他。史强开始调查这些人的身份，最终发现，这些人都是一些顶尖的科学家，他们都在研究同一个问题：宇宙的本质。史强意识到，这不是一个简单的案件，而是一个涉及到整个人类文明的重大事件。他决定与汪淼合作，一起揭开这个谜团。"
                }
            ]
        },
        {
            "id": "sports",
            "name": "赛事集锦",
            "items": [
                {
                    "id": "sports1",
                    "title": "2026年世界杯预选赛 中国VS日本",
                    "subtitle": "体育赛事",
                    "url": "https://example.com/audio/sports1.mp3",
                    "text": "2026年世界杯预选赛亚洲区12强赛，中国国家队主场对阵日本国家队。比赛在广州天河体育场举行，现场座无虚席，超过5万名球迷为中国队加油助威。上半场比赛，中国队表现出色，多次威胁日本队的球门。第35分钟，中国队获得角球机会，王燊超将球开到禁区，张玉宁头球攻门，球应声入网，中国队1比0领先。下半场比赛，日本队加强了进攻，但中国队的防守非常稳固，多次化解了日本队的进攻。最终，中国队以1比0战胜日本队，取得了世界杯预选赛的开门红。"
                },
                {
                    "id": "sports2",
                    "title": "2026年NBA全明星赛",
                    "subtitle": "体育赛事",
                    "url": "https://example.com/audio/sports2.mp3",
                    "text": "2026年NBA全明星赛在芝加哥联合中心球馆举行。东西部全明星阵容豪华，比赛精彩绝伦。东部全明星队由字母哥扬尼斯·安特托昆博领衔，西部全明星队由勒布朗·詹姆斯领衔。比赛开始后，双方展开了激烈的对攻，比分交替上升。第三节比赛，东部全明星队突然发力，打出了一波20比5的攻击波，将比分拉开。第四节比赛，西部全明星队试图反扑，但东部全明星队的防守非常稳固，最终，东部全明星队以165比158战胜西部全明星队，字母哥获得了全明星赛MVP。"
                },
                {
                    "id": "sports3",
                    "title": "2026年中超联赛 广州恒大VS上海上港",
                    "subtitle": "体育赛事",
                    "url": "https://example.com/audio/sports3.mp3",
                    "text": "中超联赛第5轮，广州恒大主场以3比0战胜了上海上港，阿兰梅开二度。比赛开始后，广州恒大就占据了场上的主动权，多次威胁上海上港的球门。第20分钟，广州恒大获得点球机会，阿兰主罚命中，广州恒大1比0领先。第40分钟，广州恒大再次获得机会，韦世豪将球传到禁区，阿兰头球攻门，球应声入网，广州恒大2比0领先。下半场比赛，广州恒大继续加强进攻，第65分钟，广州恒大获得角球机会，保利尼奥将球开到禁区，塔利斯卡头球攻门，球应声入网，广州恒大3比0领先。最终，广州恒大以3比0战胜上海上港，取得了联赛的三连胜。"
                }
            ]
        }
    ]
}

class RequestHandler(BaseHTTPRequestHandler):
    def do_GET(self):
        # 健康检查接口
        if self.path == '/health':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps({"status": "ok"}).encode('utf-8'))
        # 获取音频数据接口
        elif self.path == '/api/audio-data':
            self.send_response(200)
            self.send_header('Content-type', 'application/json')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            self.wfile.write(json.dumps(mock_audio_data).encode('utf-8'))
        else:
            self.send_response(404)
            self.end_headers()

if __name__ == '__main__':
    port = 3000
    server_address = ('', port)
    httpd = HTTPServer(server_address, RequestHandler)
    print(f"云侧服务启动成功，监听端口 {port}")
    print(f"健康检查接口: http://localhost:{port}/health")
    print(f"音频数据接口: http://localhost:{port}/api/audio-data")
    httpd.serve_forever()
