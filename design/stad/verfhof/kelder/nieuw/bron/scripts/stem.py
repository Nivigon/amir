# twee opnames per regel; sleutel zit in de proxy
import json,subprocess,sys,os,concurrent.futures as cf
API='https://api.elevenlabs.io/'
L=[('j1','SPY DATES',["[slimy, overly friendly, smiling] For you, my friend. [whispers] And you never saw me.","[sly, honeyed, chuckles softly] For you, my friend... And you never saw me."]),
('k1','KIVULI',["[flat, bored, low] Not your friend. You are a customer.","[dry, cold, quiet] Not your friend... You are a customer."]),
('j2','SPY DATES',["[chuckles, flattering] Your favorite customer, no?","[slimy, playful, giggling] Your favorite customer... no?"]),
('k2','KIVULI',["[bored, dismissive] A customer who is leaving.","[sighs, tired of him] A customer... who is leaving."]),
('j3','SPY DATES',["[whispers, confident, sly] I hear what ze harbor master says at night. What is zat worth to you?","[whispers, conspiratorial, greedy] I hear... what ze harbor master says at night. What is zat worth to you?"]),
('r1','Jeradi',["[quiet, slow, cold menace] More lies, imbecile? [long pause] Or do we talk... in de back room?","[very low, calm, threatening, almost whispering] More lies... imbecile? [pause] Or do we talk... [pause] in de back room?"]),
('j4','SPY DATES',["[panicked, fast, high-pitched, nervous laugh] No, no, no, no need! We're friends...","[terrified, stammering quickly, forced laughter] No no no no, no need! We're friends..."]),
('j5','SPY DATES',["[scared, tiny squeaky voice, trembling] ...aren't we?","[gulps, nervous, voice cracking upward] ...aren't we?"])]
def doe(a):
    i,n,vid,t,model=a;f=f'stem/{i}_{n}.mp3'
    r=subprocess.run(['curl','-sS','-m','55','-o',f,'-w','%{http_code}','-X','POST',f'{API}v1/text-to-speech/{vid}?output_format=mp3_44100_128','-H','Content-Type: application/json','-d',json.dumps({'text':t,'model_id':model,'seed':100+n*7,'voice_settings':{'stability':.4 if n==1 else .3,'similarity_boost':.75}})],capture_output=True,text=True)
    return i,n,r.stdout,r.stderr[:100],os.path.getsize(f),'' if r.stdout=='200' else open(f,errors='ignore').read()[:300]
if __name__=='__main__':
    model=sys.argv[1];V=json.loads(sys.argv[2]);only=sys.argv[3].split(',') if len(sys.argv)>3 else None;os.makedirs('stem',exist_ok=True)
    J=[(i,n+1,V[w] if isinstance(V[w],str) else V[w][n],t,model) for i,w,T in L if w in V and(not only or i in only) for n,t in enumerate(T)]
    with cf.ThreadPoolExecutor(3) as p:
        for x in p.map(doe,J):print(*x)
