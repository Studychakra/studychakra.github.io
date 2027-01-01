# the reactions to the answers of the free questions of the open talk: "~ words | line" behind the question and its sample answers
import re
p='/home/user/studychakra.github.io/tools/english/free.txt'; s=open(p,encoding='utf8').read()
L='''L fun | That sounds like a lot of fun! | ବହୁତ ମଜା ହୋଇଥିବ! | बहुत मज़ा आया होगा!
L name | That is a beautiful name! | ବହୁତ ସୁନ୍ଦର ନାମ! | बहुत सुंदर नाम है!
L reason | That is a good reason. | ଏହା ଭଲ କାରଣ। | यह अच्छा कारण है।
L person | That sounds like a good person. | ଶୁଣି ଭଲ ମଣିଷ ପରି ଲାଗୁଛି। | सुनकर अच्छे इंसान लगते हैं।
L journey | I wish you a safe journey! | ଯାତ୍ରା ଶୁଭ ହେଉ! | यात्रा शुभ हो!
L together | It is nicer to go together. | ମିଶି ଯିବା ଅଧିକ ଭଲ। | साथ जाना ज़्यादा अच्छा होता है।
L brave | You are brave to go alone! | ଏକା ଯିବା ସାହସର କଥା! | अकेले जाना हिम्मत की बात है!
L cook | Then you are a good cook! | ତେବେ ତୁମେ ଭଲ ରାନ୍ଧୁଣିଆ! | तब तो तुम अच्छे रसोइए हो!
L tasty | That sounds delicious! | ଶୁଣି ପାଟିରୁ ପାଣି ଆସିଲା! | सुनकर मुँह में पानी आ गया!
L liked | I am happy that you liked it. | ତୁମକୁ ଭଲ ଲାଗିଲା ବୋଲି ମୁଁ ଖୁସି। | मुझे खुशी है कि तुम्हें अच्छा लगा।
L keep | Very good! Keep it up. | ବହୁତ ଭଲ! ଏମିତି ଚାଲୁ ରଖ। | बहुत अच्छा! ऐसे ही करते रहो।
L told | Thank you for telling me. | କହିଥିବାରୁ ଧନ୍ୟବାଦ। | बताने के लिए धन्यवाद।
L safe | That may be right. Ask your teacher to be sure. | ତାହା ଠିକ୍ ହୋଇପାରେ। ନିଶ୍ଚିତ ହେବାକୁ ଶିକ୍ଷକଙ୍କୁ ପଚାର। | यह सही हो सकता है। पक्का करने के लिए अपने शिक्षक से पूछो।
'''
NO='^no/not'
R={
'Who is with you now?':[('nobody/no one/alone','Please call someone who is close to you today.','ଦୟାକରି ଆଜି ନିଜର କାହାକୁ ଫୋନ୍ କର।','कृपया आज अपने किसी क़रीबी को फ़ोन करो।'),('*','That is good. Stay close to each other.','ଭଲ କଥା। ପରସ୍ପର ପାଖରେ ରୁହ।','अच्छी बात है। एक-दूसरे के पास रहो।')],
'What did the doctor say?':[('*','Listen to the doctor. Everything will be fine.','ଡାକ୍ତରଙ୍କ କଥା ମାନ। ସବୁ ଠିକ୍ ହୋଇଯିବ।','डॉक्टर की बात मानो। सब ठीक हो जाएगा।')],
'Did you see a doctor?':[(NO,'Please go to a doctor soon. Health comes first.','ଦୟାକରି ଶୀଘ୍ର ଡାକ୍ତରଙ୍କ ପାଖକୁ ଯାଅ। ସ୍ୱାସ୍ଥ୍ୟ ଆଗ।','कृपया जल्दी डॉक्टर के पास जाओ। सेहत सबसे पहले।'),('*','That is good. Take rest and drink a lot of water.','ଭଲ କଥା। ବିଶ୍ରାମ ନିଅ ଓ ବହୁତ ପାଣି ପିଅ।','अच्छी बात है। आराम करो और खूब पानी पियो।')],
'What will you do differently next time?':[('not know/nothing','Look at your mistakes first. They show you the way.','ପ୍ରଥମେ ନିଜ ଭୁଲ ଦେଖ। ସେମାନେ ତୁମକୁ ବାଟ ଦେଖାନ୍ତି।','पहले अपनी ग़लतियाँ देखो। वे तुम्हें रास्ता दिखाती हैं।'),('*','That is the right plan. You will do better next time!','ଏହା ଠିକ୍ ଯୋଜନା। ଆଗକୁ ଭଲ କରିବ!','यह सही योजना है। अगली बार बेहतर करोगे!')],
'How did you celebrate?':[(NO+'/nothing','Then eat something sweet today!','ତେବେ ଆଜି କିଛି ମିଠା ଖାଅ!','तो आज कुछ मीठा खाओ!'),('*','What a happy day!','କେତେ ଖୁସିର ଦିନ!','कितना खुशी का दिन!')],
'Do you feel ready?':[(NO+'/nervous,afraid,little,scared','Take a deep breath. Read only your notes today, and sleep well.','ଲମ୍ବା ନିଶ୍ୱାସ ନିଅ। ଆଜି ଖାଲି ନିଜ ନୋଟ୍ ପଢ଼, ଆଉ ଭଲରେ ଶୁଅ।','लंबी साँस लो। आज सिर्फ़ अपने नोट्स पढ़ो और अच्छे से सोओ।'),('*','Very good! Stay calm, and read every question twice.','ବହୁତ ଭଲ! ଶାନ୍ତ ରୁହ, ଆଉ ପ୍ରତ୍ୟେକ ପ୍ରଶ୍ନ ଦୁଇଥର ପଢ଼।','बहुत अच्छा! शांत रहो और हर सवाल दो बार पढ़ो।')],
'How will you celebrate?':[('*','I wish you a wonderful day!','ତୁମ ଦିନ ସୁନ୍ଦର ହେଉ!','तुम्हारा दिन शानदार हो!')],
'Was there a cake?':[(NO,'No cake? Then sweets are fine, too!','କେକ୍ ନଥିଲା? ତେବେ ମିଠା ବି ଭଲ!','केक नहीं? तो मिठाई भी अच्छी है!'),('*','Cake makes everybody happy!','କେକ୍ ସମସ୍ତଙ୍କୁ ଖୁସି କରେ!','केक सबको खुश कर देता है!')],
'How long have you been married?':[('*','I wish you both all the best!','ତୁମ ଦୁହିଁଙ୍କୁ ମୋର ଶୁଭେଚ୍ଛା!','तुम दोनों को मेरी शुभकामनाएँ!')],
'What do you like most there?':[('food,eat,eating,sweets,biryani','The food is the best part!','ଖାଇବା ହିଁ ସବୁଠାରୁ ଭଲ!','खाना ही सबसे अच्छा हिस्सा है!'),('*','@fun')],
'What is the name?':[('*','@name')],'What is its name?':[('*','@name')],
'Did you talk about it later?':[(NO,'Try it. A few kind words can help.','ଚେଷ୍ଟା କର। କିଛି ଭଲ କଥା ସାହାଯ୍ୟ କରିପାରେ।','कोशिश करो। कुछ अच्छे शब्द मदद कर सकते हैं।'),('*','Very good! Talking is better than being angry.','ବହୁତ ଭଲ! ରାଗିବା ଅପେକ୍ଷା କଥା ହେବା ଭଲ।','बहुत अच्छा! नाराज़ रहने से बात करना बेहतर है।')],
'Did you find it again?':[(NO,'Oh, I am sorry. I hope it comes back to you.','ଓଃ, ଦୁଃଖ ଲାଗିଲା। ଆଶା କରେ ତାହା ଫେରି ପାଇବ।','ओह, दुख हुआ। उम्मीद है वह तुम्हें वापस मिल जाएगा।'),('*','What luck!','କି ଭାଗ୍ୟ!','क्या किस्मत है!')],
'What did you do then?':[('*','Such things happen. It is good to stay calm.','ଏମିତି ହୁଏ। ଶାନ୍ତ ରହିବା ଭଲ।','ऐसा हो जाता है। शांत रहना अच्छा है।')],
'What happened?':[('*','Thank you for telling me. Talking about it often helps.','କହିଥିବାରୁ ଧନ୍ୟବାଦ। ଏ ବିଷୟରେ କଥା ହେଲେ ମନ ହାଲୁକା ହୁଏ।','बताने के लिए धन्यवाद। इस बारे में बात करने से मन हल्का होता है।')],
'What made you so tired?':[('*','Then a short rest is good for you. Drink some water, too.','ତେବେ ଟିକିଏ ବିଶ୍ରାମ ତୁମ ପାଇଁ ଭଲ। ପାଣି ବି ପିଅ।','तो थोड़ा आराम तुम्हारे लिए अच्छा है। पानी भी पियो।')],
'What made you angry?':[('*','I understand. Talk about it calmly later.','ବୁଝିପାରୁଛି। ପରେ ଶାନ୍ତ ଭାବେ ଏ ବିଷୟରେ କଥା ହୁଅ।','समझत[ा/ी] हूँ। बाद में शांति से इस पर बात करो।')],
'What are you worried about?':[('exam,exams,test,paper,interview,result,study,studies','Prepare one small part every day. That helps against fear.','ପ୍ରତିଦିନ ଗୋଟିଏ ଛୋଟ ଅଂଶ ପଢ଼। ଏହା ଡର କମାଏ।','हर दिन एक छोटा हिस्सा तैयार करो। इससे डर कम होता है।'),('*','Write it down, and think of one small step that you can take.','ଏହାକୁ ଲେଖିରଖ, ଆଉ ଗୋଟିଏ ଛୋଟ ପାହାଚ କଥା ଭାବ।','इसे लिख लो और एक छोटे क़दम के बारे में सोचो।')],
'What would you like to eat?':[('*','Good choice! Enjoy your meal.','ଭଲ ପସନ୍ଦ! ଭଲରେ ଖାଅ।','अच्छी पसंद! मज़े से खाओ।')],
'What made you so happy?':[('*','That is wonderful. I am happy with you!','ଏହା ବହୁତ ଭଲ କଥା। ମୁଁ ବି ତୁମ ସହ ଖୁସି!','यह बहुत अच्छी बात है। मैं भी तुम्हारे साथ खुश हूँ!')],
'What did you do there?':[('nothing/not','Sometimes it is nice to do nothing!','କେବେ କେବେ କିଛି ନ କରିବା ବି ଭଲ!','कभी-कभी कुछ न करना भी अच्छा है!'),('*','@fun')],
'Who went with you?':[('alone/nobody/no one','@brave'),('*','@together')],'Who will go with you?':[('alone/nobody/no one','@brave'),('*','@together')],
'How did you go there?':[('walk,walked,foot','Walking is healthy!','ଚାଲିବା ସ୍ୱାସ୍ଥ୍ୟ ପାଇଁ ଭଲ!','पैदल चलना सेहत के लिए अच्छा है!'),('*','That is a good way to travel.','ଯିବା ପାଇଁ ଏହା ଭଲ ଉପାୟ।','जाने का यह अच्छा तरीका है।')],
'How will you go there?':[('walk,walking,foot','Walking is healthy!','ଚାଲିବା ସ୍ୱାସ୍ଥ୍ୟ ପାଇଁ ଭଲ!','पैदल चलना सेहत के लिए अच्छा है!'),('*','@journey')],
'When will you go?':[('*','@journey')],
'Who cooked it?':[('i/me/myself','@cook'),('mother,mom,sister,wife,grandmother,aunt','Say thank you to her today!','ଆଜି ତାଙ୍କୁ ଧନ୍ୟବାଦ କୁହ!','आज उन्हें धन्यवाद कहो!'),('*','Good food makes people happy.','ଭଲ ଖାଇବା ଲୋକଙ୍କୁ ଖୁସି କରେ।','अच्छा खाना लोगों को खुश करता है।')],
'Did you like it?':[(NO+'/boring,bad','Not everything can be good. Next time it will be better!','ସବୁ ଭଲ ହୋଇପାରେ ନାହିଁ। ଆର ଥରକୁ ଭଲ ହେବ!','सब कुछ अच्छा नहीं हो सकता। अगली बार बेहतर होगा!'),('*','@liked')],
'Who won the game?':[('lost,lose/other,they,their,opposite','Next time you will win!','ଆର ଥର ତୁମେ ଜିତିବ!','अगली बार तुम जीतोगे!'),('we/our,my,i','Congratulations to your team!','ତୁମ ଦଳକୁ ଅଭିନନ୍ଦନ!','तुम्हारी टीम को बधाई!'),('*','The most important thing is to play.','ସବୁଠାରୁ ବଡ଼ କଥା ହେଉଛି ଖେଳିବା।','सबसे बड़ी बात है खेलना।')],
'Was it difficult?':[('^no/not,easy','You see, you are getting better!','ଦେଖ, ତୁମେ ଆଗକୁ ବଢ଼ୁଛ!','देखो, तुम बेहतर हो रहे हो!'),('*','Difficult things make us stronger.','କଷ୍ଟ କାମ ଆମକୁ ସବଳ କରେ।','मुश्किल काम हमें मज़बूत बनाते हैं।')],
'What did you talk about?':[('*','It is good to talk with each other.','ପରସ୍ପର ସହ କଥା ହେବା ଭଲ।','एक-दूसरे से बात करना अच्छा है।')],
'How much did it cost?':[('*','I hope you will enjoy it for a long time!','ଆଶା କରେ ଏହା ଅନେକ ଦିନ କାମରେ ଆସିବ!','उम्मीद है यह लंबे समय तक काम आएगी!')],
'What will you do now?':[('*','Good idea!','ଭଲ କଥା!','अच्छा विचार!')],
'Did everybody like it?':[(NO,'Next time it will taste better!','ଆର ଥର ଆହୁରି ସୁଆଦ ହେବ!','अगली बार और स्वादिष्ट बनेगा!'),('*','@cook')],
'Could you rest a little?':[(NO,'Then take a little time for yourself today.','ତେବେ ଆଜି ନିଜ ପାଇଁ ଟିକିଏ ସମୟ ନିଅ।','तो आज अपने लिए थोड़ा समय निकालो।'),('*','Very good. Rest gives us new strength.','ବହୁତ ଭଲ। ବିଶ୍ରାମ ଆମକୁ ନୂଆ ଶକ୍ତି ଦିଏ।','बहुत अच्छा। आराम हमें नई ताक़त देता है।')],
'How is it going?':[('not/bad,slow,difficult,hard','Every beginning is difficult. Go on!','ପ୍ରତ୍ୟେକ ଆରମ୍ଭ କଷ୍ଟକର। ଆଗକୁ ବଢ଼!','हर शुरुआत मुश्किल होती है। आगे बढ़ो!'),('*','@keep')],
'What is the first step?':[('not know/not sure','Ask somebody who already does this.','ଯିଏ ଏହା କରୁଛନ୍ତି, ତାଙ୍କୁ ପଚାର।','जो यह करते हैं, उनसे पूछो।'),('*','Then take that step today. You can do it!','ତେବେ ଆଜି ହିଁ ସେହି ପାହାଚ ନିଅ। ତୁମେ ପାରିବ!','तो वह क़दम आज ही उठाओ। तुम कर सकते हो!')],
'What will it cost?':[('*','Save a little every month, and you will get it.','ପ୍ରତି ମାସରେ କିଛି ସଞ୍ଚୟ କର, ତାହା ପାଇଯିବ।','हर महीने थोड़ा बचाओ, वह मिल जाएगा।')],
'How much time do you have for it every day?':[('^no/not,no','Even ten minutes a day are enough to begin.','ଆରମ୍ଭ ପାଇଁ ଦିନକୁ ଦଶ ମିନିଟ୍ ବି ଯଥେଷ୍ଟ।','शुरू करने के लिए दिन में दस मिनट भी काफ़ी हैं।'),('*','That is enough if you do it every day.','ପ୍ରତିଦିନ କଲେ ଏତିକି ଯଥେଷ୍ଟ।','अगर हर दिन करो, तो इतना काफ़ी है।')],
'Is it difficult for you?':[(NO,'Very good! You are strong.','ବହୁତ ଭଲ! ତୁମେ ସବଳ।','बहुत अच्छा! तुम मज़बूत हो।'),('*','I understand. Step by step you will get there.','ବୁଝିପାରୁଛି। ଧୀରେ ଧୀରେ ପହଞ୍ଚିଯିବ।','समझत[ा/ी] हूँ। धीरे-धीरे पहुँच जाओगे।')],
'Why not?':[('*','I understand. Everybody has their own taste.','ବୁଝିପାରୁଛି। ପ୍ରତ୍ୟେକଙ୍କ ପସନ୍ଦ ଅଲଗା।','समझत[ा/ी] हूँ। सबकी अपनी पसंद होती है।')],
'Why do you like it?':[('*','@reason')],'Why do you think so?':[('*','@reason')],
'Who taught you that?':[('myself/nobody/no one/youtube,internet','You taught yourself? That is great!','ନିଜେ ଶିଖିଲ? ଏହା ବଢ଼ିଆ କଥା!','ख़ुद सीखा? यह बढ़िया है!'),('*','That was a good teacher!','ସେ ଭଲ ଶିକ୍ଷକ ଥିଲେ!','वे अच्छे शिक्षक थे!')],
'OLDER':[('older,elder,big,bigger','Then you always have someone to ask.','ତେବେ ପଚାରିବା ପାଇଁ ସବୁବେଳେ କେହି ଅଛନ୍ତି।','तब तो पूछने के लिए हमेशा कोई है।'),('younger,small,smaller,little','Then you can teach a lot!','ତେବେ ତୁମେ ବହୁତ କିଛି ଶିଖାଇପାରିବ!','तब तो तुम बहुत कुछ सिखा सकते हो!'),('*','@told')],
'What is the problem?':[('time','Make a small plan for the day. Begin with the most important thing.','ଦିନ ପାଇଁ ଛୋଟ ଯୋଜନା କର। ସବୁଠାରୁ ଜରୁରୀ କାମରୁ ଆରମ୍ଭ କର।','दिन की छोटी योजना बनाओ। सबसे ज़रूरी काम से शुरू करो।'),('*','Thank you for telling me. Think of one small step that you can take today.','କହିଥିବାରୁ ଧନ୍ୟବାଦ। ଆଜି ନେଇପାରୁଥିବା ଗୋଟିଏ ଛୋଟ ପାହାଚ କଥା ଭାବ।','बताने के लिए धन्यवाद। एक छोटा क़दम सोचो, जो आज उठा सको।')],
'What is it?':[('*','@tasty')],'What did you eat today?':[('nothing/not','Please eat something soon!','ଦୟାକରି ଶୀଘ୍ର କିଛି ଖାଅ!','कृपया जल्दी कुछ खाओ!'),('*','@tasty')],
'What are you studying at the moment?':[('*','That is useful. Go on!','ଏହା କାମରେ ଆସିବ। ଆଗକୁ ବଢ଼!','यह काम आएगा। आगे बढ़ो!')],
'Since when have you done that?':[('*','You can be proud of that.','ତୁମେ ଏହାକୁ ନେଇ ଗର୍ବ କରିପାର।','तुम इस पर गर्व कर सकते हो।')],
'What do you grow in your field?':[('*','That is hard and honest work.','ଏହା କଷ୍ଟର ଓ ସଚ୍ଚୋଟ କାମ।','यह मेहनत का और ईमानदारी का काम है।')],
'What kind of person is he?':[('*','@person')],'What kind of person is she?':[('*','@person')],
'Please tell me more about him.':[('*','@person')],'Please tell me more about her.':[('*','@person')],'Please tell me more about them.':[('*','@told')],'Please tell me about it!':[('*','I like that idea!','ମୋତେ ଏହା ଭଲ ଲାଗିଲା!','मुझे यह विचार अच्छा लगा!')],
'What is your teacher like?':[('*','A teacher like that helps you to learn.','ଏପରି ଶିକ୍ଷକ ଶିଖିବାରେ ସାହାଯ୍ୟ କରନ୍ତି।','ऐसे शिक्षक सीखने में मदद करते हैं।')],
'Do you go there often?':[(NO,'Once in a while is good, too.','ବେଳେବେଳେ ଯିବା ବି ଭଲ।','कभी-कभी जाना भी अच्छा है।'),('*','It is good to have a quiet place.','ଗୋଟିଏ ଶାନ୍ତ ସ୍ଥାନ ଥିବା ଭଲ।','एक शांत जगह होना अच्छा है।')],
'What do you do with it?':[('*','Very good! That is useful for every job.','ବହୁତ ଭଲ! ଏହା ପ୍ରତ୍ୟେକ କାମରେ ଦରକାରୀ।','बहुत अच्छा! यह हर काम में उपयोगी है।')],
'What is your favourite colour?':[('*','That is a beautiful colour!','ଏହା ସୁନ୍ଦର ରଙ୍ଗ!','यह सुंदर रंग है!')],
'Which game do you like?':[('*','That is a great game!','ଏହା ବଢ଼ିଆ ଖେଳ!','यह बढ़िया खेल है!')],'Which film do you like?':[('*','That sounds interesting!','ଶୁଣି ମଜାଦାର ଲାଗୁଛି!','सुनने में दिलचस्प है!')],
'Can you?':[(NO,'You can learn it!','ତୁମେ ଶିଖିପାରିବ!','तुम सीख सकते हो!'),('*','Wonderful! I would like to see that.','ଚମତ୍କାର! ମୁଁ ତାହା ଦେଖିବାକୁ ଚାହେଁ।','शानदार! मैं वह देखना चाहूँग[ा/ी]।')],'And you?':[('*','@good')],
'Did you like the joke?':[(NO,'Then I will find a better one!','ତେବେ ମୁଁ ଆଉ ଭଲଟିଏ ଖୋଜିବି!','तो मैं एक बेहतर खोजूँग[ा/ी]!'),('*','@liked')],'Did you like the story?':[(NO,'Then I will find a better one!','ତେବେ ମୁଁ ଆଉ ଭଲଟିଏ ଖୋଜିବି!','तो मैं एक बेहतर खोजूँग[ा/ी]!'),('*','@liked')],
'What do you think?':[('*','@safe')],'Please tell me what you think.':[('*','That is a good point.','ଏହା ଭଲ କଥା।','यह अच्छी बात कही।')],'What do you want to tell me about it?':[('*','That was interesting. Thank you for telling me.','ଏହା ମଜାଦାର ଥିଲା। କହିଥିବାରୁ ଧନ୍ୟବାଦ।','यह दिलचस्प था। बताने के लिए धन्यवाद।')],
'Can you tell me a little more?':[('*','@told')],'Please tell me more about it.':[('*','@told')],'How do you feel about it?':[('*','@told')],
'Is everything all right now?':[(NO,'I hope everything will be fine soon.','ଆଶା କରେ ଶୀଘ୍ର ସବୁ ଠିକ୍ ହୋଇଯିବ।','उम्मीद है जल्दी सब ठीक हो जाएगा।'),('*','Good to hear that!','ଶୁଣି ଭଲ ଲାଗିଲା!','सुनकर अच्छा लगा!')],
'Do you sometimes fight with each other?':[(NO+'/never','That is nice. You are good friends.','ଭଲ କଥା। ତୁମେ ଭଲ ସାଙ୍ଗ।','अच्छी बात है। तुम अच्छे दोस्त हो।'),('*','That happens in every family!','ଏହା ପ୍ରତ୍ୟେକ ପରିବାରରେ ହୁଏ!','यह हर परिवार में होता है!')],
'How often do you do it?':[('every,daily,always,often,all','Then you must be good at it!','ତେବେ ତୁମେ ଏଥିରେ ଭଲ ହୋଇଥିବ!','तब तो तुम इसमें अच्छे होगे!'),('*','It is good to have time for that.','ସେଥିପାଇଁ ସମୟ ଥିବା ଭଲ।','इसके लिए समय होना अच्छा है।')],
'What did you read last?':[('*','That sounds interesting!','ଶୁଣି ମଜାଦାର ଲାଗୁଛି!','सुनने में दिलचस्प है!')],'What is the story about?':[('*','I would like to see that film!','ମୁଁ ସେହି ଫିଲ୍ମ ଦେଖିବାକୁ ଚାହେଁ!','मैं वह फ़िल्म देखना चाहूँग[ा/ी]!')],
'What did you like most there?':[('*','That is beautiful. I hope you can go again!','ବହୁତ ସୁନ୍ଦର। ଆଶା କରେ ପୁଣି ଯିବ!','बहुत सुंदर। उम्मीद है फिर जाओगे!')],
}
if '\n~ ' in s: s='\n'.join(x for x in s.split('\n') if not x.startswith('~ '))
if 'L fun |' not in s: s=s.replace('L next | Let us talk',L+'L next | Let us talk',1)
s=s.replace("#   & | line                       another line for the same case  > | line     said right after the line before\n","#   & | line                       another line for the same case  > | line     said right after the line before\n#   ~ words | line                 the reaction to the answer, when the line before ended with a question\n") if '#   ~ words' not in s else s
out=[]; lines=s.split('\n'); i=0; used=set(); topicq=False
def ends(l):
    # the question at the end of the English part of a line of the partner
    if not l or l[0] not in 'LQM&=>': return None
    x=l.split(' | '); en=next((y for y in x[1:] if re.match(r'^[A-Z“]',y.strip()) and not re.search('[\u0900-\u0b7f]',y)),None)
    if not en: return None
    m=re.search(r'(?:^|[.!?:]\}?\s+)([^.!?]+\?|Please tell me[^.!?]*[.!])$',en.strip()); return m and m[1]
while i<len(lines):
    l=lines[i]; out.append(l); i+=1; q=ends(l)
    if not q: continue
    if i<len(lines) and lines[i].startswith('> '): continue
    while i<len(lines) and lines[i].startswith('- '): out.append(lines[i]); i+=1
    k=q if q in R else 'OLDER' if 'older or younger' in q else None
    if k is None:
        if not re.search(r'hear (one|a joke)|begin again|another way|still there|What is your name|^Why\?$',q): print('no reaction for:',q,'|',l[:60])
        continue
    used.add(k); out += ['~ '+' | '.join(x) for x in R[k]]
open(p,'w',encoding='utf8').write('\n'.join(out)); print('not used:',set(R)-used); print(len(out),'lines')
