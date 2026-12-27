import React, { useMemo, useState } from "react";
import {
  Alert,
  Modal,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

const COLORS = {
  bg:"#11131A", panel:"#181B24", panel2:"#20232E", line:"#303440",
  text:"#F4F5F8", muted:"#9A9DAC", accent:"#7C67F2", accent2:"#9A8AFF",
  green:"#65D4A3", orange:"#F2B45D", red:"#F17B89", blue:"#63A7F5",
};

const initialObjects = [
  {id:"ground",name:"Ground",type:"Terrain",position:"0, -1, 0",color:"#70BE84",icon:"■"},
  {id:"tree",name:"Ancient Oak",type:"Model",position:"-3, 0, 1",color:"#69C98A",icon:"♣"},
  {id:"spawn",name:"SpawnLocation",type:"Spawn",position:"0, 0, 3",color:"#8A73FF",icon:"◎"},
  {id:"platform",name:"Cloud Platform",type:"Part",position:"4, 2, -2",color:"#70A9FF",icon:"▰"},
];

const catalog = [
  {id:"oak",name:"Ancient Oak Forest",kind:"Model",color:"#69C98A",rating:"4.9",size:"12 MB",tag:"Nature"},
  {id:"obby",name:"Obby Kit — Neon",kind:"Plugin",color:"#A184FF",rating:"4.8",size:"Plugin",tag:"Building"},
  {id:"avatar",name:"Explorer Avatar Pack",kind:"Avatar",color:"#F2B45D",rating:"4.7",size:"18 MB",tag:"Character"},
  {id:"terrain",name:"Pro Terrain Studio",kind:"Plugin",color:"#63A7F5",rating:"4.9",size:"Plugin",tag:"Terrain"},
];

const skillTracks = [
  {id:"design",name:"World Design",icon:"✦",level:14,xp:68,color:"#9A8AFF",skills:["Composition","Lighting","Materials","Level Flow"]},
  {id:"script",name:"Gameplay Scripting",icon:"{ }",level:9,xp:44,color:"#63A7F5",skills:["Variables","Events","Physics","State"]},
  {id:"coding",name:"Code Studio",icon:"⌘",level:11,xp:58,color:"#65D4A3",skills:["Luau","TypeScript","APIs","Debugging"]},
  {id:"3d",name:"3D Modeling",icon:"◇",level:7,xp:32,color:"#F2B45D",skills:["Topology","UVs","Meshes","PBR"]},
  {id:"testing",name:"AI Testing",icon:"✓",level:12,xp:61,color:"#F17B89",skills:["Playtests","Bug Hunt","Balance","Automation"]},
  {id:"agent",name:"Agent Engineering",icon:"✺",level:6,xp:26,color:"#A184FF",skills:["Prompts","Tools","Memory","Safety"]},
];

const agents = [
  {id:"design",name:"Nova",role:"Design Agent",icon:"✦",color:"#9A8AFF",status:"Ready",task:"World composition"},
  {id:"script",name:"Syntax",role:"Scripting Agent",icon:"{ }",color:"#63A7F5",status:"Ready",task:"Gameplay logic"},
  {id:"testing",name:"Quinn",role:"Testing Agent",icon:"✓",color:"#F17B89",status:"Standby",task:"Bug and balance review"},
  {id:"coding",name:"Byte",role:"Coding Agent",icon:"⌘",color:"#65D4A3",status:"Ready",task:"Luau / TypeScript"},
];

function Pill({text,color=COLORS.accent}) {
  return <View style={[styles.pill,{borderColor:color+"55"}]}><View style={[styles.dot,{backgroundColor:color}]}/><Text style={styles.pillText}>{text}</Text></View>;
}

function IconButton({label,onPress,active=false}) {
  return <Pressable onPress={onPress} style={[styles.iconButton,active&&styles.iconButtonActive]}><Text style={[styles.iconButtonText,active&&{color:"white"}]}>{label}</Text></Pressable>;
}

export default function App() {
  const [tab,setTab] = useState("scene");
  const [objects,setObjects] = useState(initialObjects);
  const [selectedId,setSelectedId] = useState("spawn");
  const [prompt,setPrompt] = useState("");
  const [messages,setMessages] = useState([
    {role:"agent",text:"I can create worlds, edit objects, configure avatars, and prepare publishing actions. Describe what you want to build."},
  ]);
  const [working,setWorking] = useState(false);
  const [publishOpen,setPublishOpen] = useState(false);
  const [publishStatus,setPublishStatus] = useState("");
  const [query,setQuery] = useState("");
  const [selectedAgent,setSelectedAgent] = useState("design");
  const [activeLesson,setActiveLesson] = useState(null);
  const [lessonProgress,setLessonProgress] = useState({});

  const selected = useMemo(()=>objects.find(item=>item.id===selectedId)||null,[objects,selectedId]);

  async function runAgent() {
    const request = prompt.trim();
    if(!request){ Alert.alert("Agent","Describe a game idea first."); return; }
    setWorking(true);
    setMessages(old=>[...old,{role:"user",text:request},{role:"agent",text:"Analyzing scene intent and generating an editable draft…"}]);
    setPrompt("");
    try {
      const response = await fetch("http://localhost:8787/api/agent/plan",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prompt:request,objects})});
      if(!response.ok) throw new Error(`Agent server unavailable (${response.status})`);
      const data=await response.json();
      if(Array.isArray(data.objects)&&data.objects.length){
        setObjects(old=>[...old,...data.objects]);
        setSelectedId(data.objects[0].id);
      }
      setMessages(old=>[...old.slice(0,-1),{role:"agent",text:data.explanation||"Editable scene draft created."}]);
      setTab("scene");
    } catch(error) {
      const lower=request.toLowerCase();
      let draft;
      if(/egg|chicken|character|avatar|creature/.test(lower)){
        draft=[
          {id:"egg-s1",name:/egg/.test(lower)?"Golden Egg Creature":"Custom Creature",type:"Model",position:"0, 1, 0",color:/egg/.test(lower)?"#F2B45D":"#69C98A",icon:"♟"},
          {id:"egg-s2",name:"Creature Glow Accent",type:"Part",position:"0, 2, 0",color:"#FFF0A6",icon:"✦"},
          {id:"egg-s3",name:"Creature Spawn",type:"Spawn",position:"0, 0, 3",color:"#A184FF",icon:"◎"},
        ];
      }else if(/obby|parkour|jump/.test(lower)){
        draft=[
          {id:"obby-s1",name:"Obby Spawn",type:"Spawn",position:"0, 0, 4",color:"#A184FF",icon:"◎"},
          {id:"obby-p1",name:"Jump Platform",type:"Part",position:"0, 1, 1",color:"#73D3A1",icon:"▰"},
          {id:"obby-p2",name:"Jump Platform",type:"Part",position:"2, 2, -2",color:"#F2B45D",icon:"▰"},
        ];
      }else{
        draft=[
          {id:"scene-s1",name:"Adventure Spawn",type:"Spawn",position:"0, 0, 4",color:"#A184FF",icon:"◎"},
          {id:"scene-p1",name:"Trail Marker",type:"Model",position:"-2, 0, 0",color:"#69C98A",icon:"♣"},
          {id:"scene-p2",name:"Reward Sphere",type:"Part",position:"3, 1, -2",color:"#F2B45D",icon:"●"},
        ];
      }
      setObjects(old=>[...old,...draft]);setSelectedId(draft[0].id);
      setMessages(old=>[...old.slice(0,-1),{role:"agent",text:"Cloud agent is offline, so I created a local editable draft. Connect AI_API_URL in the server environment for provider-powered planning."}]);
    } finally {setWorking(false);}
  }

  async function publish() {
    setPublishStatus("Preparing secure publish request…");
    try {
      const response=await fetch("http://localhost:8787/api/publish",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({projectName:"Forge AI Draft",objectCount:objects.length})});
      if(!response.ok) throw new Error("Publish service rejected the request");
      const data=await response.json();
      setPublishStatus(data.mode==="configured"?`Publish submitted: ${data.message}`:"Credentials not configured. The publish workflow was validated locally.");
    } catch(error) {
      setPublishStatus("Server offline. Publishing is disabled until the secured backend is running.");
    }
  }

  function addObject(item) {
    const newObject={id:`${item.kind}-${Date.now()}`,name:item.name,type:item.kind,position:"0, 0, 0",color:item.color,icon:item.kind==="Avatar"?"♟":item.kind==="Plugin"?"⌁":"▰"};
    setObjects(old=>[...old,newObject]);setSelectedId(newObject.id);setTab("scene");
  }

  const catalogResults=catalog.filter(item=>`${item.name} ${item.kind} ${item.tag}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content"/>
      <View style={styles.topbar}>
        <View style={styles.brand}><View style={styles.brandMark}><Text style={styles.brandMarkText}>F</Text></View><View><Text style={styles.brandTitle}>Forge AI</Text><Text style={styles.brandSub}>Studio</Text></View></View>
        <Pill text="Autosaved" color={COLORS.green}/>
        <Pressable style={styles.publishButton} onPress={()=>setPublishOpen(true)}><Text style={styles.publishText}>Publish</Text></Pressable>
      </View>

      <View style={styles.workspace}>
        {tab==="scene" && <ScrollView contentContainerStyle={styles.scenePanel}>
          <View style={styles.toolbar}>
            <IconButton label="↖" active/><IconButton label="M"/><IconButton label="R"/><IconButton label="S"/><View style={styles.toolbarDivider}/><IconButton label="↶"/><IconButton label="↷"/>
          </View>
          <View style={styles.viewport}>
            <View style={styles.grid}/>
            <View style={styles.skyGlow}/>
            <View style={styles.ground}><View style={styles.groundGrid}/></View>
            {objects.map((item,index)=>(
              <Pressable key={item.id} onPress={()=>setSelectedId(item.id)} style={[styles.worldObject,{left:`${16+(index*18)%70}%`,bottom:item.type==="Spawn"?105:70+(index%3)*42,borderColor:item.id===selectedId?COLORS.accent2:"transparent",backgroundColor:item.color+"D8"}]}>
                <Text style={styles.worldObjectIcon}>{item.icon}</Text>
                {item.id===selectedId&&<View style={styles.selectionHandle}/>}
              </Pressable>
            ))}
            <View style={styles.viewportBadge}><Text style={styles.viewportBadgeText}>◉  3D VIEWPORT</Text></View>
            <Pill text="60 FPS" color={COLORS.green}/>
          </View>
          <View style={styles.sectionHeader}><Text style={styles.sectionTitle}>Explorer</Text><Text style={styles.count}>{objects.length} objects</Text></View>
          {objects.map(item=>(
            <Pressable key={item.id} onPress={()=>setSelectedId(item.id)} style={[styles.objectRow,item.id===selectedId&&styles.objectRowActive]}>
              <View style={[styles.objectIcon,{backgroundColor:item.color+"25"}]}><Text style={{color:item.color}}>{item.icon}</Text></View>
              <View style={styles.objectInfo}><Text style={styles.objectName}>{item.name}</Text><Text style={styles.objectType}>{item.type}  ·  {item.position}</Text></View>
              <Text style={styles.chevron}>›</Text>
            </Pressable>
          ))}
        </ScrollView>}

        {tab==="build" && <ScrollView contentContainerStyle={styles.panel}><Text style={styles.panelTitle}>Build</Text><Text style={styles.panelLead}>Create and place an editable object.</Text>
          <View style={styles.buildGrid}>
            {[["▰","Block","Part","#70A9FF"],["●","Sphere","Part","#F2B45D"],["◈","Model","Model","#69C98A"],["◎","Spawn","Spawn","#A184FF"]].map(([icon,label,kind,color])=>(
              <Pressable key={label} style={styles.buildCard} onPress={()=>{const item={id:`object-${Date.now()}`,name:label,type:kind,position:"0, 0, 0",color,icon};setObjects(old=>[...old,item]);setSelectedId(item.id);setTab("scene");}}>
                <Text style={[styles.buildIcon,{color}]}>{icon}</Text><Text style={styles.buildLabel}>{label}</Text>
              </Pressable>
            ))}
          </View>
          {selected && <View style={styles.propertyCard}><Text style={styles.cardTitle}>Quick properties</Text><Text style={styles.fieldLabel}>Name</Text><TextInput value={selected.name} onChangeText={value=>setObjects(old=>old.map(o=>o.id===selectedId?{...o,name:value}:o))} style={styles.input}/><Text style={styles.fieldLabel}>Position</Text><TextInput value={selected.position} onChangeText={value=>setObjects(old=>old.map(o=>o.id===selectedId?{...o,position:value}:o))} style={styles.input}/></View>}
        </ScrollView>}

        {tab==="agent" && <View style={styles.chatPanel}>
          <View style={styles.chatHeader}><View><Text style={styles.panelTitle}>AI Agent</Text><Text style={styles.onlineLabel}>●  Provider-ready  ·  Online planning</Text></View><Pill text="AGENT 1" color={COLORS.accent2}/></View>
          <ScrollView contentContainerStyle={styles.messages}>{messages.map((message,index)=><View key={index} style={[styles.message,message.role==="user"?styles.userMessage:styles.agentMessage]}><Text style={[styles.messageRole,message.role==="user"&&{color:"#CCC4FF"}]}>{message.role==="user"?"YOU":"FORGE AI"}</Text><Text style={styles.messageText}>{message.text}</Text></View>)}</ScrollView>
          <View style={styles.promptBar}><TextInput value={prompt} onChangeText={setPrompt} placeholder="Build a neon obby with 12 levels…" placeholderTextColor="#777B89" multiline style={styles.promptInput}/><Pressable disabled={working} onPress={runAgent} style={[styles.sendButton,working&&{opacity:.55}]}><Text style={styles.sendText}>{working?"…":"↗"}</Text></Pressable></View>
        </View>}

        {tab==="library" && <ScrollView contentContainerStyle={styles.panel}><Text style={styles.panelTitle}>Library</Text><Text style={styles.panelLead}>Models, avatars, plugins, and game kits.</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search models, avatars, plugins…" placeholderTextColor="#777B89" style={styles.search}/>
          {catalogResults.map(item=><View key={item.id} style={styles.catalogCard}><View style={[styles.catalogIcon,{backgroundColor:item.color+"25"}]}><Text style={{color:item.color,fontSize:22}}>{item.kind==="Plugin"?"⌁":item.kind==="Avatar"?"♟":"♣"}</Text></View><View style={styles.catalogInfo}><View style={styles.catalogNameLine}><Text style={styles.catalogName}>{item.name}</Text><Text style={styles.rating}>★ {item.rating}</Text></View><Text style={styles.catalogMeta}>{item.kind}  ·  {item.size}  ·  {item.tag}</Text></View><Pressable style={styles.addButton} onPress={()=>addObject(item)}><Text style={styles.addButtonText}>Add</Text></Pressable></View>)}
        </ScrollView>}

        {tab==="agents" && <ScrollView contentContainerStyle={styles.panel}>
          <Text style={styles.panelTitle}>AI Agent Team</Text><Text style={styles.panelLead}>Specialized agents for design, scripting, code, testing, and finding content.</Text>
          {agents.map(agent=><Pressable key={agent.id} onPress={()=>setSelectedAgent(agent.id)} style={[styles.agentCard,selectedAgent===agent.id&&styles.agentCardActive]}>
            <View style={[styles.agentAvatar,{backgroundColor:agent.color+"25"}]}><Text style={{color:agent.color,fontSize:19,fontWeight:"900"}}>{agent.icon}</Text></View>
            <View style={styles.catalogInfo}><Text style={styles.catalogName}>{agent.name}</Text><Text style={styles.catalogMeta}>{agent.role}  ·  {agent.task}</Text></View><Pill text={agent.status} color={agent.status==="Ready"?COLORS.green:COLORS.orange}/>
          </Pressable>)}
          <View style={styles.propertyCard}><Text style={styles.cardTitle}>Agent Console</Text><Text style={styles.modalText}>Choose an agent, give it a task, then review the editable result before it changes the scene.</Text><TextInput value={prompt} onChangeText={setPrompt} placeholder="Example: create a golden egg character with animated glow…" placeholderTextColor="#777B89" multiline style={[styles.promptInput,{marginTop:12,maxHeight:100}]}/><Pressable style={styles.publishAction} onPress={runAgent}><Text style={styles.publishActionText}>Run selected agent</Text></Pressable></View>
        </ScrollView>}

        {tab==="learn" && <ScrollView contentContainerStyle={styles.panel}>
          <Text style={styles.panelTitle}>Learning Forge</Text><Text style={styles.panelLead}>Build skills through hands-on projects and guided reviews.</Text>
          <View style={styles.learnSummary}><View><Text style={styles.learnLevel}>Level 12</Text><Text style={styles.catalogMeta}>1,840 XP  ·  7 day streak</Text></View><View style={styles.levelRing}><Text style={styles.levelRingText}>72%</Text></View></View>
          {skillTracks.map(track=><View key={track.id} style={styles.skillCard}>
            <View style={styles.skillTop}><View style={[styles.skillIcon,{backgroundColor:track.color+"22"}]}><Text style={{color:track.color,fontWeight:"900"}}>{track.icon}</Text></View><View style={{flex:1}}><Text style={styles.catalogName}>{track.name}</Text><Text style={styles.catalogMeta}>Level {track.level}  ·  {track.xp}% mastery</Text></View><Text style={[styles.skillLevel,{color:track.color}]}>LV {track.level}</Text></View>
            <View style={styles.xpTrack}><View style={[styles.xpFill,{width:`${track.xp}%`,backgroundColor:track.color}]}/></View>
            <View style={styles.skillChips}>{track.skills.map(skill=><Pressable key={skill} onPress={()=>setActiveLesson({track:track.name,skill})} style={styles.skillChip}><Text style={styles.skillChipText}>{skill}</Text></Pressable>)}</View>
          </View>)}
          {activeLesson&&<View style={styles.propertyCard}><Text style={styles.cardTitle}>{activeLesson.track}: {activeLesson.skill}</Text><Text style={styles.modalText}>Practice mission: build one editable example, explain your design decision, and use the Testing Agent to check it.</Text><Pressable style={styles.publishAction} onPress={()=>{setLessonProgress(old=>({...old,[`${activeLesson.track}:${activeLesson.skill}`]:true}));setActiveLesson({...activeLesson,complete:true});setPrompt(`Practice ${activeLesson.track}: ${activeLesson.skill}. Create a small beginner project and explain each step.`);setTab("agents");}}><Text style={styles.publishActionText}>{lessonProgress[`${activeLesson.track}:${activeLesson.skill}`]?"Practice again":"+25 XP · Start practice"}</Text></Pressable></View>}
        </ScrollView>}

        {tab==="publish" && <ScrollView contentContainerStyle={styles.panel}><Text style={styles.panelTitle}>Publish</Text><Text style={styles.panelLead}>Prepare a secure Roblox Open Cloud release.</Text>
          <View style={styles.propertyCard}><Pill text="SERVER-ONLY CREDENTIALS" color={COLORS.orange}/><Text style={styles.fieldLabel}>Experience name</Text><TextInput defaultValue="Forge AI Draft" style={styles.input}/><Text style={styles.fieldLabel}>Release channel</Text><TextInput defaultValue="Development" style={styles.input}/><Pressable style={styles.publishAction} onPress={()=>setPublishOpen(true)}><Text style={styles.publishActionText}>Review & publish</Text></Pressable></View>
        </ScrollView>}
      </View>

      <View style={styles.mobileNav}>
        {[["scene","▤","Scene"],["build","＋","Build"],["agent","✦","Agent"],["agents","Team","Team"],["library","⬡","Library"],["learn","◷","Learn"],["publish","↗","Publish"]].map(([id,icon,label])=><Pressable key={id} onPress={()=>setTab(id)} style={[styles.navButton,tab===id&&styles.navButtonActive]}><Text style={[styles.navIcon,tab===id&&{color:COLORS.accent2}]}>{icon}</Text><Text style={[styles.navLabel,tab===id&&{color:"white"}]}>{label}</Text></Pressable>)}
      </View>

      <Modal visible={publishOpen} transparent animationType="fade" onRequestClose={()=>setPublishOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={()=>setPublishOpen(false)}><Pressable style={styles.modal} onPress={()=>{}}><Text style={styles.modalTitle}>Publish experience</Text><Text style={styles.modalText}>The server keeps Roblox credentials private. Publishing uses the Open Cloud adapter and must be enabled by authorized project owners.</Text><View style={styles.modalRow}><Pill text={`${objects.length} objects`} color={COLORS.blue}/><Pill text="Draft" color={COLORS.orange}/></View><Text style={styles.publishStatus}>{publishStatus}</Text><Pressable style={styles.publishAction} onPress={publish}><Text style={styles.publishActionText}>Start secure publish</Text></Pressable><Pressable style={styles.modalCancel} onPress={()=>setPublishOpen(false)}><Text style={styles.modalCancelText}>Cancel</Text></Pressable></Pressable></Pressable>
      </Modal>
    </SafeAreaView>
  );
}

const styles=StyleSheet.create({
  safe:{flex:1,backgroundColor:COLORS.bg},
  topbar:{height:58,paddingHorizontal:12,flexDirection:"row",alignItems:"center",gap:8,borderBottomWidth:1,borderColor:COLORS.line,backgroundColor:"#171920"},
  brand:{flexDirection:"row",alignItems:"center",gap:8,flex:1},brandMark:{width:31,height:31,borderRadius:9,alignItems:"center",justifyContent:"center",backgroundColor:COLORS.accent},brandMarkText:{color:"white",fontWeight:"900",fontSize:16},brandTitle:{color:"white",fontWeight:"800",fontSize:14},brandSub:{color:COLORS.muted,fontSize:9,letterSpacing:1.6,textTransform:"uppercase"},
  pill:{height:25,paddingHorizontal:8,borderRadius:20,borderWidth:1,flexDirection:"row",alignItems:"center",gap:5,backgroundColor:"#1A1C24"},dot:{width:6,height:6,borderRadius:3},pillText:{color:"#C7C9D2",fontSize:9,fontWeight:"700"},
  publishButton:{height:34,paddingHorizontal:11,borderRadius:8,alignItems:"center",justifyContent:"center",backgroundColor:COLORS.accent},publishText:{color:"white",fontSize:12,fontWeight:"800"},
  workspace:{flex:1,backgroundColor:"#12141B"},mobileNav:{height:68,paddingBottom:6,paddingHorizontal:4,flexDirection:"row",alignItems:"center",borderTopWidth:1,borderColor:COLORS.line,backgroundColor:"#181A22"},navButton:{flex:1,height:56,alignItems:"center",justifyContent:"center",gap:3,borderRadius:9},navButtonActive:{backgroundColor:"#302A49"},navIcon:{color:COLORS.muted,fontSize:18},navLabel:{color:COLORS.muted,fontSize:9,fontWeight:"700"},
  scenePanel:{paddingBottom:18},toolbar:{height:43,paddingHorizontal:8,flexDirection:"row",alignItems:"center",gap:5,borderBottomWidth:1,borderColor:COLORS.line,backgroundColor:"#191B23"},iconButton:{width:32,height:32,borderRadius:7,alignItems:"center",justifyContent:"center"},iconButtonActive:{backgroundColor:"#493E77"},iconButtonText:{color:"#A9ACB8",fontSize:15,fontWeight:"700"},toolbarDivider:{width:1,height:20,marginHorizontal:4,backgroundColor:COLORS.line},
  viewport:{height:300,overflow:"hidden",backgroundColor:"#1B1D28"},grid:{...StyleSheet.absoluteFillObject,opacity:.12,transform:[{rotate:"45deg"}]},skyGlow:{position:"absolute",width:300,height:300,borderRadius:150,alignSelf:"center",top:-155,backgroundColor:"#5A5180",opacity:.13},ground:{position:"absolute",left:45,right:45,bottom:38,height:150,transform:[{rotate:"45deg"}],borderRadius:18,backgroundColor:"#6DAE7C",borderWidth:1,borderColor:"#91CCA099"},groundGrid:{...StyleSheet.absoluteFillObject,opacity:.12,borderWidth:1,borderColor:"#EAF7EA"},worldObject:{position:"absolute",width:52,height:52,borderRadius:12,borderWidth:2,alignItems:"center",justifyContent:"center",shadowColor:"#000",shadowOpacity:.25,shadowRadius:8,elevation:5},worldObjectIcon:{color:"white",fontSize:21,fontWeight:"900"},selectionHandle:{position:"absolute",width:9,height:9,borderRadius:5,borderWidth:2,borderColor:"white",top:-9,backgroundColor:COLORS.accent},viewportBadge:{position:"absolute",top:12,left:12,height:25,paddingHorizontal:8,borderRadius:5,borderWidth:1,borderColor:"#464A58",alignItems:"center",justifyContent:"center",backgroundColor:"#171922CC"},viewportBadgeText:{color:"#CED0DA",fontSize:9,fontWeight:"800",letterSpacing:1},
  sectionHeader:{height:44,paddingHorizontal:14,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderColor:COLORS.line},sectionTitle:{color:"#C9CBD5",fontSize:11,fontWeight:"800",textTransform:"uppercase",letterSpacing:1},count:{color:COLORS.muted,fontSize:10},objectRow:{marginHorizontal:10,marginTop:7,height:58,paddingHorizontal:10,borderRadius:9,borderWidth:1,borderColor:"transparent",flexDirection:"row",alignItems:"center",gap:9},objectRowActive:{borderColor:"#6151A6",backgroundColor:"#302A49"},objectIcon:{width:36,height:36,borderRadius:8,alignItems:"center",justifyContent:"center"},objectInfo:{flex:1},objectName:{color:"#E7E8EF",fontSize:12,fontWeight:"700"},objectType:{color:COLORS.muted,fontSize:9,marginTop:3},chevron:{color:"#777A89",fontSize:22},
  panel:{padding:16,paddingBottom:30},panelTitle:{color:"white",fontSize:20,fontWeight:"850",letterSpacing:-.3},panelLead:{color:COLORS.muted,fontSize:12,marginTop:5,marginBottom:16},buildGrid:{flexDirection:"row",flexWrap:"wrap",gap:10},buildCard:{width:"47%",height:110,borderRadius:12,borderWidth:1,borderColor:COLORS.line,alignItems:"center",justifyContent:"center",backgroundColor:COLORS.panel},buildIcon:{fontSize:24,marginBottom:8},buildLabel:{color:"#D8DAE4",fontSize:12,fontWeight:"700"},propertyCard:{marginTop:18,padding:13,borderRadius:12,borderWidth:1,borderColor:COLORS.line,backgroundColor:COLORS.panel},cardTitle:{color:"#E7E8EF",fontSize:13,fontWeight:"800",marginBottom:12},fieldLabel:{color:COLORS.muted,fontSize:10,marginTop:9,marginBottom:5},input:{height:42,paddingHorizontal:11,borderRadius:8,borderWidth:1,borderColor:"#3C404C",color:"white",backgroundColor:"#12141A"},
  chatPanel:{flex:1},chatHeader:{height:62,paddingHorizontal:14,flexDirection:"row",alignItems:"center",justifyContent:"space-between",borderBottomWidth:1,borderColor:COLORS.line},onlineLabel:{color:COLORS.green,fontSize:9,marginTop:3},messages:{padding:14,gap:9,paddingBottom:20},message:{maxWidth:"86%",padding:12,borderRadius:12,borderWidth:1,borderColor:COLORS.line},agentMessage:{alignSelf:"flex-start",backgroundColor:COLORS.panel},userMessage:{alignSelf:"flex-end",backgroundColor:"#302A49",borderColor:"#594A98"},messageRole:{color:"#8E91A1",fontSize:8,fontWeight:"900",letterSpacing:1,marginBottom:5},messageText:{color:"#E6E7ED",fontSize:12,lineHeight:18},promptBar:{height:82,padding:10,flexDirection:"row",alignItems:"flex-end",gap:8,borderTopWidth:1,borderColor:COLORS.line,backgroundColor:"#171920"},promptInput:{flex:1,minHeight:46,maxHeight:64,paddingHorizontal:12,paddingVertical:10,borderRadius:10,borderWidth:1,borderColor:"#3D414D",color:"white",backgroundColor:"#111319",fontSize:12},sendButton:{width:46,height:46,borderRadius:10,alignItems:"center",justifyContent:"center",backgroundColor:COLORS.accent},sendText:{color:"white",fontSize:19,fontWeight:"900"},
  search:{height:42,paddingHorizontal:12,borderRadius:9,borderWidth:1,borderColor:"#3C404C",color:"white",backgroundColor:"#12141A",marginBottom:10},catalogCard:{height:74,marginBottom:9,padding:9,borderRadius:11,borderWidth:1,borderColor:COLORS.line,flexDirection:"row",alignItems:"center",gap:9,backgroundColor:COLORS.panel},catalogIcon:{width:42,height:42,borderRadius:9,alignItems:"center",justifyContent:"center"},catalogInfo:{flex:1},catalogNameLine:{flexDirection:"row",alignItems:"center",justifyContent:"space-between",gap:5},catalogName:{flex:1,color:"#E5E6ED",fontSize:11,fontWeight:"800"},rating:{color:COLORS.orange,fontSize:9},catalogMeta:{color:COLORS.muted,fontSize:9,marginTop:5},addButton:{height:31,paddingHorizontal:10,borderRadius:7,borderWidth:1,borderColor:"#5C5097",alignItems:"center",justifyContent:"center",backgroundColor:"#302A49"},addButtonText:{color:"#DCD5FF",fontSize:10,fontWeight:"800"},
  publishAction:{height:44,marginTop:16,borderRadius:9,alignItems:"center",justifyContent:"center",backgroundColor:COLORS.accent},publishActionText:{color:"white",fontSize:13,fontWeight:"800"},modalBackdrop:{flex:1,padding:20,alignItems:"center",justifyContent:"center",backgroundColor:"#070811CC"},modal:{width:"100%",maxWidth:420,padding:18,borderRadius:16,borderWidth:1,borderColor:"#414653",backgroundColor:"#1A1D26"},modalTitle:{color:"white",fontSize:18,fontWeight:"850"},modalText:{color:"#AEB1BF",fontSize:11,lineHeight:17,marginTop:8},modalRow:{marginTop:12,flexDirection:"row",gap:8},publishStatus:{minHeight:18,color:COLORS.orange,fontSize:10,marginTop:12},modalCancel:{height:40,alignItems:"center",justifyContent:"center",marginTop:7},modalCancelText:{color:"#AEB1BF",fontSize:12,fontWeight:"700"},
  agentCard:{height:68,marginBottom:8,paddingHorizontal:10,borderRadius:11,borderWidth:1,borderColor:COLORS.line,flexDirection:"row",alignItems:"center",gap:9,backgroundColor:COLORS.panel},agentCardActive:{borderColor:"#6657A8",backgroundColor:"#302A49"},agentAvatar:{width:44,height:44,borderRadius:22,alignItems:"center",justifyContent:"center"},learnSummary:{height:88,marginBottom:10,paddingHorizontal:14,borderRadius:12,borderWidth:1,borderColor:COLORS.line,flexDirection:"row",alignItems:"center",justifyContent:"space-between",backgroundColor:COLORS.panel},learnLevel:{color:"white",fontSize:17,fontWeight:"900"},levelRing:{width:58,height:58,borderRadius:29,borderWidth:5,borderColor:"#735FE5",alignItems:"center",justifyContent:"center",backgroundColor:"#222431"},levelRingText:{color:"#DDD7FF",fontSize:11,fontWeight:"900"},skillCard:{marginBottom:9,padding:12,borderRadius:12,borderWidth:1,borderColor:COLORS.line,backgroundColor:COLORS.panel},skillTop:{height:42,flexDirection:"row",alignItems:"center",gap:9},skillIcon:{width:38,height:38,borderRadius:9,alignItems:"center",justifyContent:"center"},skillLevel:{fontSize:9,fontWeight:"900"},xpTrack:{height:5,marginTop:8,borderRadius:3,overflow:"hidden",backgroundColor:"#303440"},xpFill:{height:5,borderRadius:3},skillChips:{marginTop:9,flexDirection:"row",flexWrap:"wrap",gap:6},skillChip:{height:27,paddingHorizontal:9,borderRadius:14,borderWidth:1,borderColor:"#414653",alignItems:"center",justifyContent:"center",backgroundColor:"#232632"},skillChipText:{color:"#C7C9D3",fontSize:9,fontWeight:"700"},
});
