extends RefCounted
## Persistent local records and the paper clues found in the six rooms.
## A run is never resumed from disk. Only options, archives and completed runs persist.

const SAVE_PATH := "user://night_bell.cfg"
const DIFFICULTIES := ["见习", "夜巡", "险境"]
const PLACES := ["教二楼", "旧回廊"]
const BRIEF := [
	"铃声来得更晚，留给你更多躲藏时间。",
	"两次取证，一次撤离。听见铃响就找柜子。",
	"脚步会暴露位置。黑暗中也要留意身后。"
]
const TOOL_TIPS := [
	"电磁表在异常物附近亮起。长按采样，等待指示灯稳定。",
	"测温枪显示物体表面温度。仪表读数需要持续采样确认。",
	"录音机能捉到室内的回声。静止采样，留意第二个声音。",
	"紫外灯能照出残留痕迹。靠近物件，长按采样记录痕迹。"
]
const MEMOS := [
	["缺席者", "十一月七日  ·  点名册", "全班四十二个人，我数了三遍。可每次合上点名册，最后一排总有人喊到。\n\n我把第四十三行撕了下来。第二天，那一行又出现了，是我的字。"],
	["钟摆", "十一月八日  ·  实验记录", "电闸断开后，示波器还在走。每隔十三秒，波形上就多出一道尖峰。\n\n我关了灯。隔着玻璃，抽屉里那只坏掉的秒表又开始走了。"],
	["空白带", "十一月九日  ·  值班便签", "十二点以后别再放校歌。旧磁带倒着听，能听见有人从三楼往楼下报数。\n\n听到自己的房间号时，放开按键，千万不要回答。"],
	["封存单", "十一月十日  ·  移交记录", "来人只留下一个纸箱。签收栏是空的，归还日期却填了明天。\n\n箱底有一枚铜铃。摇了十二次才响，放下之后，又响了一次。"],
	["背面", "十一月十一日  ·  素描纸背面", "今天画静物。桌上只有一只蓝瓷瓶，纸上却多了一只倒扣的铜铃。\n\n我把画纸翻过来，在背面摸到了一个湿漉漉的圆圈。"],
	["逾期", "十一月十二日  ·  借阅卡", "那本书没有名字。每晚闭馆，我都在三楼的还书箱里找到它。\n\n今天最后一页多了一行字。\n“明天晚上，轮到你来点名。”"]
]

var options := {
	"volume": 0.64, "sensitivity": 0.46, "brightness": 0.50, "sway": 0.65,
	"flashes": true, "fullscreen": false, "quality": 1, "difficulty": 1,
	"guide": true, "invert_y": false, "fov": 0.40, "site": 0
}
var records := {"cases": 0, "solved": 0, "best": 0, "notes": 0, "identified": 0, "last_seed": 0}
var persist := true
var _path: String

func _init(path: String = SAVE_PATH) -> void:
	_path = path

func load_local() -> void:
	if not persist:
		return
	var cfg := ConfigFile.new()
	if cfg.load(_path) != OK:
		return
	for key in options:
		var value: Variant = cfg.get_value("options", key, options[key])
		if typeof(value) == typeof(options[key]) and (not value is float or is_finite(value)):
			options[key] = clampf(value, 0.0, 1.0) if value is float else value
	options.difficulty = clampi(int(options.difficulty), 0, 2)
	options.quality = clampi(int(options.quality), 0, 2)
	options.site = clampi(int(options.site),0,PLACES.size()-1)
	for key in records:
		var value: Variant = cfg.get_value("records", key, 0)
		if value is int:
			records[key] = maxi(0, value)

func save_local() -> void:
	if not persist:
		return
	var cfg := ConfigFile.new()
	for key in options:
		cfg.set_value("options", key, options[key])
	for key in records:
		cfg.set_value("records", key, records[key])
	var error := cfg.save(_path)
	if error != OK:
		push_warning("无法写入夜巡档案 (%s)" % error_string(error))

func recover(id: int) -> bool:
	if id < 0 or id >= MEMOS.size():
		return false
	var new_note: bool = (int(records.notes) & (1 << id)) == 0
	if new_note:
		records.notes = int(records.notes) | (1 << id)
		save_local()
	return new_note

func count_notes() -> int:
	var found := 0
	for i in MEMOS.size():
		if int(records.notes) & (1 << i):
			found += 1
	return found

func record_result(result: Dictionary, case_seed: int) -> void:
	records.cases += 1
	records.last_seed = case_seed
	if result.get("correct", false):
		records.solved += 1
		records.identified = int(records.identified) | (1 << int(result.entity))
	records.best = maxi(int(records.best), int(result.get("score", 0)))
	save_local()

static func timecode(seconds: float) -> String:
	var whole := maxi(0, int(seconds))
	return "%02d:%02d" % [whole / 60, whole % 60]
