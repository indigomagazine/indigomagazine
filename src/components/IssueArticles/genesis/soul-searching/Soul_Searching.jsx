import { useState, useEffect, useRef, useCallback } from "react";
import "./Soul_Searching.css";
import { MEDIA } from "./media";

const photo1 = MEDIA.dsc00362;
console.log("PHOTO 1 URL:", photo1);
const photo3 = MEDIA.img1376;
const photo4 = MEDIA.img1558;
const photo5 = MEDIA.dsc00222;
const photo6 = MEDIA.dsc00628;
const photo7 = MEDIA.img8116;

const Grap1 = MEDIA.g1;
const Grap2 = MEDIA.g2;
 

function TitleImg({ src }) {
  return (
    <div style={{ textAlign: "center" }}>
      <img
        src={src}
        alt="Magazine photograph"
        style={{ maxWidth: "100%", height: "auto" }}
      />
    </div>
  );
}
function textbox({ text }) {
  return (
    <div style={{ textAlign: "center" }}>
      <img
        src={text}
        alt="Magazine photograph"
        style={{ maxWidth: "100%", maxHeight: "100%", font: "04B_20_.TTF",}}
      />
    </div>
  );
}
function Graphic({ src }) {
  return (
    <div style={{ textAlign: "center" }}>
      <img
        src={src}
        alt="Graphic"
        style={{ maxWidth: "100%", height: "auto" }}
      />
    </div>
  );
}
function TitleBox({ text }) {
  return (
    <div
      style={{
        width: "30%",
        
        margin: "50px auto",
        padding: "35px 40px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        color: "Black",
        backgroundColor: "white",
        border: "1px solid white",
        outline: "2px solid white",
        outlineOffset: "4px",
        fontSize: "64px",
        fontFamily: "MyFont",
        letterSpacing: "3px",
        position: "absolute",
        height: "120px",
        left: "60px",
      }}
    >
      
      <h1 style={{ margin: "0" }}>{text}</h1>
    </div>
  );
}
function SubtitleBox({ text }) {
  return (
    <div
      style={{
        width: "25%",
        
        margin: "50px auto",
        padding: "25px 40px",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        color: "Black",
        backgroundColor: "white",
        border: "1px solid white",
        outline: "2px solid white",
        outlineOffset: "4px",
        fontSize: "34px",
        fontFamily: "MyFont",
        letterSpacing: "3px",
        position: "absolute",
        top: "150px",
        height: "50px",
        left: "150px",
      }}
    >
      
      <h1 style={{ margin: "0" }}>{text}</h1>
    </div>
  );
}
function Img1({ Src1 }) {
  return (
    <div
      style={{
        padding: "20px 24px",
        paddingTop: "150px",
        width: "80%",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        float: "right",
        gap: "24px",
      }}
    >
      <TitleImg src={Src1} />
    </div>
  );
}

function Graphic0({ src }) {
  return (
    <div
      style={{
        padding: "20px 24px",
        
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "90px",
 
   
      }}
    >
      <Graphic src={src} />
    </div>
  );
}
function Img3({ Src3 }) {
  return (
    <div
      style={{
        
        width: "60%",
        margin: "0 auto",
        marginTop:"50px",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "90px",
       
      }}
    >
      <TitleImg src={Src3} />
    </div>
  );
}
function Img4({ Src4 }) {
  return (
    <div
      style={{
        padding: "20px 24px",
        width: "60%",
        margin: "0 auto",
       
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "90px",
         
      }}
    >
      <TitleImg src={Src4} />
    </div>
  );
}
function Img5({ Src5 }) {
  return (
    <div
      style={{
        padding: "20px 24px",
        width: "40%",
        margin: "0 auto",
        marginTop: "100px",
        display: "flex",
        flexDirection: "column",
        float: "right",
        gap: "90px",
      }}
    >
      <TitleImg src={Src5} />
    </div>
  );
}
function Img6({ Src6 }) {
  return (
    <div
      style={{
        padding: "20px 24px",
        width: "40%",
        margin: "0 auto",
        
        display: "flex",
        flexDirection: "column",
        float: "right",
        gap: "90px",
      }}
    >
      <TitleImg src={Src6} />
    </div>
  );
}
function Img7({ Src7 }) {
  return (
    <div
      style={{
        padding: "20px 24px",
        width: "60%",
        margin: "20px auto",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "90px",
        
      }}
    >
      <TitleImg src={Src7} />
    </div>
  );
}
function Text1({ text }) {
  return (
    <div
      style={{
        padding: "10px 14px",
        width: "60%",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "24px",
        color: "white",
        border: "1px solid white",
        outline: "2px solid white",
        outlineOffset: "4px",
      }}
    >
      <p>{text}</p>
    </div>
  );
}
function Text2({ text1 }) {
  return (
    <div
      style={{
        padding: "10px 14px",
        width: "17%",
        margin: "0 auto",
        marginBottom:"30px",
        display: "flex",
        flexDirection: "column",
        float: "right",
        gap: "24px",
        border: "1px solid white",
        outline: "2px solid white",
        outlineOffset: "4px",
       
       fontFamily: "MyFont",
       
        
      }}
    >
      <p>{text1}</p>
    </div>
  );
}
function Text3({ text2 }) {
  return (
    <div
      style={{
        
        width: "400px",         
        minHeight: "300px",    
        padding: "20px",
        position: "absolute",
        boxSizing: "border-box",
        top: "2170px",
        left: "1000px",
        gap: "24px",
        backgroundColor: "white",
        color: "black",
        border: "1px solid white",
        outline: "2px solid white",
        outlineOffset: "4px",
      }}
    >
      <p>{text2}</p>
    </div>
  );
}
function Text4({ text3 }) {
  return (
    <div
      style={{
        
    padding: "20px 24px",
        width: "23%",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "24px",
       color: "white",
       border: "1px solid white",
       outline: "2px solid white",
        outlineOffset: "4px",
      }}
    >
      <p>{text3}</p>
    </div>
  );
}
function Text5({ text4 }) {
  return (
    <div
      style={{
        
     width: "600px",         
        minHeight: "300px",    
        padding: "20px",
        position: "absolute",
        boxSizing: "border-box",
        top: "3370px",
        left: "480px",
        gap: "24px",
        backgroundColor: "white",
        color: "black",
       border: "1px solid white",
       outline: "2px solid white",
        outlineOffset: "4px",
      }}
    >
      <p>{text4}</p>
    </div>
  );
}
function Text6({ text5 }) {
  return (
    <div
      style={{
        
       padding: "20px 24px",
        width: "100%",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "24px",
       color: "white",
    border: "1px solid white",
    borderRadius: "5px",
       outline: "2px solid white",
        outlineOffset: "4px",
      }}
    >
      <p>{text5}</p>
    </div>
  );
}
function Text7({ text6 }) {
  return (
    <div
      style={{
        
       padding: "10px 14px",
        width: "60%",
        margin: "30px auto",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "24px",
       color: "white",
       borderRadius: "20px",
    border: "1px solid white",
       outline: "2px solid white",
        outlineOffset: "4px",
      }}
    >
      <p>{text6}</p>
    </div>
  );
}
function Text8({ text7 }) {
  return (
    <div
      style={{
        
       padding: "10px 14px",
        width: "61%",
        margin: "20px auto",
        display: "flex",
        flexDirection: "column",
        float: "right",
        gap: "24px",
       color: "white",
       borderRadius: "40px",
    border: "1px solid white",
       outline: "2px solid white",
        outlineOffset: "4px",
      }}
    >
      <p>{text7}</p>
    </div>
  );
}
function Text9({ text8 }) {
  return (
    <div
      style={{
        
       padding: "10px 14px",
        width: "100%",
        margin: "150px auto",
        display: "flex",
        flexDirection: "column",
        float: "center",
        gap: "24px",
      
       color: "white",
        borderRadius: "20px",  
        boxShadow: "0 0 10px #fff, 0 0 25px #4dfff0",
      }}
    >
      <p>{text8}</p>
    </div>
  );
}
function Text10({ text9 }) {
  return (
    <div
      style={{
        
       padding: "10px 14px",
        width: "100%",
        margin: "200px auto",
        display: "flex",
        flexDirection: "column",
        float: "center",
        gap: "24px",
        fontSize: "34px",
       color: "white",
        borderRadius: "50px",  
        boxShadow: "0 0 10px #fff, 0 0 25px #4dfff0, 0 0 45px #4df9ff",
      }}
    >
      <p>{text9}</p>
    </div>
  );
}
function Graphic1({ src }) {
  return (
    <div
      style={{
        padding: "20px 24px",
       
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "90px",
   
   
      }}
    >
      <Graphic src={src} />
    </div>
  );
}
function Graphic2({ src }) {
  return (
    <div
      style={{
        padding: "-20px 17775px",
        
        margin: "0 auto",
       marginLeft: "200px",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "90px",
  
   
      }}
    >
      <Graphic src={src} />
    </div>
  );
}
function Graphic3({ src }) {
  return (
    <div
      style={{
        padding: "20px 24px",
        width: "40%",
    height: "350px",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "90px",
     backgroundColor: "black",
    position: "relative",
    zIndex: "-1",
   
      }}
    >
    
    </div>
  );
}
function Graphic4({ src }) {
  return (
    <div
      style={{
        padding: "20px 24px",
        width: "40%",
    height: "300px",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        float: "right",
        gap: "90px",
     backgroundColor: "black",
    position: "relative",
    zIndex: "-1",
   
      }}
    >
     
    </div>
  );
}
function Graphic5({ src }) {
  return (
    <div
      style={{
        padding: "20px 24px",
        width: "39%",
    height: "300px",
        margin: "0 auto",
        display: "flex",
        flexDirection: "column",
        float: "left",
        gap: "90px",
     backgroundColor: "black",
    position: "relative",
    zIndex: "-1",
      }}
    >
      
    </div>
  );
}




export default function SoulSearching() {
  return (
    
  
    <div className="soul-searching">
      
      <Img1 Src1={photo1} />
      <TitleBox text="Soul Searching" />
      <SubtitleBox text="Written by: Jiya Gupta"/>
       <div style={{ padding: "100px" }}>
<Text1  text="Her hands shook as she pressed them against her leg. Calm down. But her heart wouldn’t listen. It kept beating faster, faster, faster. The thumping was in her ears, her head throbbed, her lip still tingled with pain from how hard she had bitten it. Remi’s gaze was at the window of the train. Outside trees and grass ran past her, but all she could see was her reflection. I don’t even know who that is. 
	The thought was bitter and uninvited. But it wasn’t hers. It was her friend, Thalia’s. She said it an hour ago. Remi remembered her tone. It was as if she had gathered all of her spite and disappointment and aimed it directly at her. Thalia said it hastily, fists clenched on either side of her. She could see her breath in the cold air, the sun had set. They were both outside the train when it happened, the one both of them took home. "/>
      
  <Text2 text1="“Why are you doing this right now?” Remi asked, throwing her hands out and taking a step forward. She wasn’t usually like this, the one who took the step forward first. But over the past month Thalia had kept saying comments about her. It would be nice if you wear some color, wait this one suits you! Thalia’s expression tightened, the glimmer she usually had in her eyes had dimmed. “Because Remi you–” she stopped, swallowing and glancing to the side. Irritation flashed through Remi, her face started to feel warm. “You can’t back out now. You were the one who started this. You-”
	“I don’t even know who you are!” Thalia said. Her face was wet. She was crying. When did that happen? Remi didn’t know when she had started crying. The realization unsettled her. “I– you just seem so so boxed in! You come to work in the same clothes, which I find absolutely crazy that you have multiple pairs of the same clothes! You look at me like I’m some unobtainable version of you like its just I don’t know! I don’t know okay? It just feels like you’re not being yourself and its driving me insane.”
"/>
<Img3 Src3={photo3} />
      <Graphic1 src={Grap2} />
      <Img4 Src4={photo4} />
      <Img5 Src5={photo5} />
      <Text3 text2="Remi didn’t respond to her. And a part of her, on the train looking at herself, keeps poking at the same dumbfoundedness. Why didn’t she respond? Maybe Thalia’s right. Maybe she isn’t being herself. She thought about it as she got off the train and walked to her apartment. Remi’s thumb hovered over Thalia’s contact, she should check if she made it home safe. She didn’t text her.”
"/>
<Text4 text3="Getting ready for the morning was different this time. Instead of going for her usual white polo shirt, Remi paused. Thalia’s words sat beneath her ribs, like a simmering pot of water. Maybe she should try color. She put on an indigo shirt. On her desktop was a small, glittery hairclip. She had it since childhood, a gift from someone she lost touch with in 1st grade. Remi slid it through her bangs. 
	On her way to work, she saw more people wearing indigo than she had ever seen before. The guy sitting next to her had indigo stickers on his water bottle, and the woman walking in the aisle had an indigo scarf.
	Her hands kept going back to her phone. Opening the camera and checking how she looked. She hadn’t worn color in a long time. The clip on her head caught sunlight in a flashy way that she knew no one associated with her. Remi felt uncomfortable. Like she had taken a piece of herself and put it on display for everyone to see. It made her stomach churn. "/>
    <Graphic2 src={Grap1}/>
     <Img6 Src6={photo6} />
     <Img7 Src7={photo7} />
     <Graphic3 />
     <Text5 text4="The moment she entered the office, her eyes went immediately to Thalia. The dread that was building up in her chest ever since last night had compounded into this growing snowball of anxiety that throbbed in the back of her head. Thalia’s desk was empty. For a moment, Remi forgot about her mental state. Did she not make it home?
	She should have texted her. Why did she hesitate? Was it her ego? Her stupid, selfish ego? Who knows what might’ve happened– “oh no seriously, don’t worry about it! I have some time to train the new employee today. Trust, I’ll have him ready by the end of the shift.” The voice cut through her thoughts. It was warm, it was loud, it was Thalia.
"/>
 <Text6 text5="Remi dropped her things on her desk and bolted to the bathroom. She didn’t care how she looked in front of her coworkers. She couldn’t see her. Thalia couldn’t see her. She turned the faucet on so it didn’t seem like she ran in here just to avoid Thalia. But Remi secretly knew that was impossible. 
	She was so nervous. So anxious. So easily readable. She wasn’t confident like Thalia, she didn’t smile openly, she picked at her sleeve whenever the conversation went into unknown terriroity. She did so many things. So many things that were different from Thalia. 
	The thoughts came one after another. Building viciously upon each other in an endless cycle she had ran many times. But as she looked at herself in the mirror, Remi’s eyes kept going to her hair clip. It glittered, even in the flat bathroom light. Just like it did in the morning. She had never seen Thalia wearing a hair clip. 
	When had she decided that being different from Thalia was bad? The thought echoed in her mind. She didn’t have an answer. Just like when she didn’t have an answer last night when Thalia said she wasn’t herself.  But is having an answer always the right thing?
	Why can’t she just… be? Why does she have to justify her choices and herself and her looks to everyone around her? Why can’t she just be Remi? No. The better question is what was stopping her from being Remi?
"/>
<Text7 text6="She recognized her reflection. It was her. Her eyes were round and soft. She thought a lot before she spoke, and her tone was usually neutral most of the time. But she felt so deeply. Talking drained her, but she’d love a good argument that she could win. She liked winning. She was competitive. The thoughts came one after another. Building benevolently upon each other in an endless cycle she had never ran before.
	Remi’s feet felt light. They carried her outside the bathroom. Her heart had started to beat again, faster, faster, faster. But it fueled her. Her irritation and anger and anxiety all hit at once like a wave crashing into a concrete wall– Thalia was a jerk. Remi had to tell her, right now.
	The clicking of keyboards and smell of freshly brewed coffee was what hit her first. She hadn’t noticed that when she walked in today. Everyone was doing their work. Thalia looked up from her desk across the room. Her expression tightened, just as it did last night. Her lips parted, as if she was about to say something. 
"/>
<Graphic4 />
<Text8 text7="“Thalia. You’re an ass!” The words came out fast. It felt reliving to say, reliving to hear her own voice. It was the first time she was hearing it in so long. Everyones heads swilved in Remi’s direction. One of her coworkers, Brandon, had his mouth open in shock. The silence was thick. She didn’t care.
	Thalia laughed. Loud and open. Brandon looked between the two of them. “Thalia, what did you do to Remi?” He asked playfully, lifting an eyebrow. “Wow Remi, didn’t know you had that in you.” Her boss  said. Others talked amongst themselves in chatter that carried well across the room.
	Remi’s face felt hot. She suddenly realized what she had just done and quickly sat down. Some chuckled at her behavior. Just as quickly as it started, the talking withered out and a comfortable silence swept over the office. 
 
"/>
<Graphic5 />
<div style={{ textAlign: "center"}}>
<Text9 text8="Her eyes went to Thalia’s again. She was staring at her. A huge, wide smile on her face, like Remi had handed her the moon. She couldn’t help but smile herself, a tiny, lopsided one.
	
"/>
<Text10 text9="
	Remi had found herself.

"/>
</div>
    </div>
    </div>
  );
}