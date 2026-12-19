extends SceneTree
## Isolated material/pose check, independent of the level and case logic.
## Run with --script res://tests/lighting.gd -- <existing capture directory>

const Equipment := preload("res://scripts/equipment.gd")
const Visitor := preload("res://scripts/visitor.gd")

func _initialize() -> void:
	call_deferred("_stage")

func _stage() -> void:
	var scene := Node3D.new()
	root.add_child(scene)
	var camera := Camera3D.new()
	scene.add_child(camera)
	camera.fov = 70
	camera.near = 0.015
	camera.position = Vector3(0,1.42,0)
	camera.current = true
	var stage := WorldEnvironment.new()
	stage.environment = Environment.new()
	stage.environment.background_mode = Environment.BG_COLOR
	stage.environment.background_color = Color("303f45")
	stage.environment.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	stage.environment.ambient_light_color = Color("9ba8bb")
	stage.environment.ambient_light_energy = 0.33
	scene.add_child(stage)
	var visitor := Visitor.new()
	scene.add_child(visitor)
	visitor.build()
	var gear := Equipment.new()
	camera.add_child(gear)
	gear.build()
	var data := {"signal":0.64,"progress":0.17,"reading":"3.82 mG"}
	var reads := ["3.82 mG","-12.4 °C","录音中","荧光水痕"]
	var output_dir := OS.get_cmdline_user_args()[0] if OS.get_cmdline_user_args() else "user://"
	for i in 4:
		data.reading = reads[i]
		gear.select(i,true)
		visitor.set_kind(i)
		visitor.place(0.32,Vector2(-0.35,-1.94+i*0.32),Vector2(0.1,1.0),i>1,true)
		gear.update_pose(0.5,data,0,0,0,i%2==1,false,false,0.0,camera.fov)
		for _frame in 6:
			await process_frame
		if DisplayServer.get_name() != "headless":
			await RenderingServer.frame_post_draw
			var img := root.get_texture().get_image()
			assert(img.save_png(output_dir.path_join("gear%d.png" % i))==OK)
	print("VIEWMODEL TEST OK")
	quit()
