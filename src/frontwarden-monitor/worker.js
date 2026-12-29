import { connect } from "cloudflare:sockets";
const PSL_RULES = "ac,com.ac,edu.ac,gov.ac,mil.ac,net.ac,org.ac,ad,ae,ac.ae,co.ae,gov.ae,mil.ae,net.ae,org.ae,sch.ae,aero,airline.aero,airport.aero,accident-investigation.aero,accident-prevention.aero,aerobatic.aero,aeroclub.aero,aerodrome.aero,agents.aero,air-surveillance.aero,air-traffic-control.aero,aircraft.aero,airtraffic.aero,ambulance.aero,association.aero,author.aero,ballooning.aero,broker.aero,caa.aero,cargo.aero,catering.aero,certification.aero,championship.aero,charter.aero,civilaviation.aero,club.aero,conference.aero,consultant.aero,consulting.aero,control.aero,council.aero,crew.aero,design.aero,dgca.aero,educator.aero,emergency.aero,engine.aero,engineer.aero,entertainment.aero,equipment.aero,exchange.aero,express.aero,federation.aero,flight.aero,freight.aero,fuel.aero,gliding.aero,government.aero,groundhandling.aero,group.aero,hanggliding.aero,homebuilt.aero,insurance.aero,journal.aero,journalist.aero,leasing.aero,logistics.aero,magazine.aero,maintenance.aero,marketplace.aero,media.aero,microlight.aero,modelling.aero,navigation.aero,parachuting.aero,paragliding.aero,passenger-association.aero,pilot.aero,press.aero,production.aero,recreation.aero,repbody.aero,res.aero,research.aero,rotorcraft.aero,safety.aero,scientist.aero,services.aero,show.aero,skydiving.aero,software.aero,student.aero,taxi.aero,trader.aero,trading.aero,trainer.aero,union.aero,workinggroup.aero,works.aero,af,com.af,edu.af,gov.af,net.af,org.af,ag,co.ag,com.ag,net.ag,nom.ag,org.ag,ai,com.ai,net.ai,off.ai,org.ai,al,com.al,edu.al,gov.al,mil.al,net.al,org.al,am,co.am,com.am,commune.am,net.am,org.am,ao,co.ao,ed.ao,edu.ao,gov.ao,gv.ao,it.ao,og.ao,org.ao,pb.ao,aq,ar,bet.ar,com.ar,coop.ar,edu.ar,gob.ar,gov.ar,int.ar,mil.ar,musica.ar,mutual.ar,net.ar,org.ar,seg.ar,senasa.ar,tur.ar,arpa,e164.arpa,home.arpa,in-addr.arpa,ip6.arpa,iris.arpa,uri.arpa,urn.arpa,as,gov.as,asia,at,ac.at,sth.ac.at,co.at,gv.at,or.at,au,asn.au,com.au,edu.au,gov.au,id.au,net.au,org.au,conf.au,oz.au,act.au,nsw.au,nt.au,qld.au,sa.au,tas.au,vic.au,wa.au,act.edu.au,catholic.edu.au,nsw.edu.au,nt.edu.au,qld.edu.au,sa.edu.au,tas.edu.au,vic.edu.au,wa.edu.au,qld.gov.au,sa.gov.au,tas.gov.au,vic.gov.au,wa.gov.au,aw,com.aw,ax,az,biz.az,co.az,com.az,edu.az,gov.az,info.az,int.az,mil.az,name.az,net.az,org.az,pp.az,pro.az,ba,com.ba,edu.ba,gov.ba,mil.ba,net.ba,org.ba,bb,biz.bb,co.bb,com.bb,edu.bb,gov.bb,info.bb,net.bb,org.bb,store.bb,tv.bb,bd,ac.bd,ai.bd,co.bd,com.bd,edu.bd,gov.bd,id.bd,info.bd,it.bd,mil.bd,net.bd,org.bd,sch.bd,tv.bd,be,ac.be,bf,gov.bf,bg,0.bg,1.bg,2.bg,3.bg,4.bg,5.bg,6.bg,7.bg,8.bg,9.bg,a.bg,b.bg,c.bg,d.bg,e.bg,f.bg,g.bg,h.bg,i.bg,j.bg,k.bg,l.bg,m.bg,n.bg,o.bg,p.bg,q.bg,r.bg,s.bg,t.bg,u.bg,v.bg,w.bg,x.bg,y.bg,z.bg,bh,com.bh,edu.bh,gov.bh,net.bh,org.bh,bi,co.bi,com.bi,edu.bi,or.bi,org.bi,biz,bj,africa.bj,agro.bj,architectes.bj,assur.bj,avocats.bj,co.bj,com.bj,eco.bj,econo.bj,edu.bj,info.bj,loisirs.bj,money.bj,net.bj,org.bj,ote.bj,restaurant.bj,resto.bj,tourism.bj,univ.bj,bm,com.bm,edu.bm,gov.bm,net.bm,org.bm,bn,com.bn,edu.bn,gov.bn,net.bn,org.bn,bo,com.bo,edu.bo,gob.bo,int.bo,mil.bo,net.bo,org.bo,tv.bo,web.bo,academia.bo,agro.bo,arte.bo,blog.bo,bolivia.bo,ciencia.bo,cooperativa.bo,democracia.bo,deporte.bo,ecologia.bo,economia.bo,empresa.bo,ia.bo,indigena.bo,industria.bo,info.bo,medicina.bo,movimiento.bo,musica.bo,natural.bo,nombre.bo,noticias.bo,patria.bo,plurinacional.bo,politica.bo,profesional.bo,pueblo.bo,revista.bo,salud.bo,tecnologia.bo,tksat.bo,transporte.bo,wiki.bo,br,9guacu.br,abc.br,adm.br,adv.br,agr.br,aju.br,am.br,anani.br,aparecida.br,api.br,app.br,arq.br,art.br,ato.br,b.br,barueri.br,belem.br,bet.br,bhz.br,bib.br,bio.br,blog.br,bmd.br,boavista.br,bsb.br,campinagrande.br,campinas.br,caxias.br,cim.br,cng.br,cnt.br,com.br,contagem.br,coop.br,coz.br,cri.br,cuiaba.br,curitiba.br,def.br,des.br,det.br,dev.br,ecn.br,eco.br,edu.br,emp.br,enf.br,eng.br,esp.br,etc.br,eti.br,far.br,feira.br,flog.br,floripa.br,fm.br,fnd.br,fortal.br,fot.br,foz.br,fst.br,g12.br,geo.br,ggf.br,goiania.br,gov.br,ac.gov.br,al.gov.br,am.gov.br,ap.gov.br,ba.gov.br,ce.gov.br,df.gov.br,es.gov.br,go.gov.br,ma.gov.br,mg.gov.br,ms.gov.br,mt.gov.br,pa.gov.br,pb.gov.br,pe.gov.br,pi.gov.br,pr.gov.br,rj.gov.br,rn.gov.br,ro.gov.br,rr.gov.br,rs.gov.br,sc.gov.br,se.gov.br,sp.gov.br,to.gov.br,gru.br,ia.br,imb.br,ind.br,inf.br,jab.br,jampa.br,jdf.br,joinville.br,jor.br,jus.br,leg.br,leilao.br,lel.br,log.br,londrina.br,macapa.br,maceio.br,manaus.br,maringa.br,mat.br,med.br,mil.br,morena.br,mp.br,mus.br,natal.br,net.br,niteroi.br,*.nom.br,not.br,ntr.br,odo.br,ong.br,org.br,osasco.br,palmas.br,poa.br,ppg.br,pro.br,psc.br,psi.br,pvh.br,qsl.br,radio.br,rec.br,recife.br,rep.br,ribeirao.br,rio.br,riobranco.br,riopreto.br,salvador.br,sampa.br,santamaria.br,santoandre.br,saobernardo.br,saogonca.br,seg.br,sjc.br,slg.br,slz.br,social.br,sorocaba.br,srv.br,taxi.br,tc.br,tec.br,teo.br,the.br,tmp.br,trd.br,tur.br,tv.br,udi.br,vet.br,vix.br,vlog.br,wiki.br,xyz.br,zlg.br,bs,com.bs,edu.bs,gov.bs,net.bs,org.bs,bt,com.bt,edu.bt,gov.bt,net.bt,org.bt,bv,bw,ac.bw,agric.bw,co.bw,gov.bw,me.bw,net.bw,org.bw,shop.bw,by,gov.by,mil.by,com.by,of.by,bz,co.bz,com.bz,edu.bz,gov.bz,net.bz,org.bz,ca,ab.ca,bc.ca,mb.ca,nb.ca,nf.ca,nl.ca,ns.ca,nt.ca,nu.ca,on.ca,pe.ca,qc.ca,sk.ca,yk.ca,gc.ca,cat,cc,cd,gov.cd,cf,cg,ch,ci,ac.ci,asso.ci,co.ci,com.ci,ed.ci,edu.ci,go.ci,gouv.ci,int.ci,net.ci,or.ci,org.ci,*.ck,!www.ck,cl,co.cl,gob.cl,gov.cl,mil.cl,cm,co.cm,com.cm,gov.cm,net.cm,cn,ac.cn,com.cn,edu.cn,gov.cn,mil.cn,net.cn,org.cn,ah.cn,bj.cn,cq.cn,fj.cn,gd.cn,gs.cn,gx.cn,gz.cn,ha.cn,hb.cn,he.cn,hi.cn,hk.cn,hl.cn,hn.cn,jl.cn,js.cn,jx.cn,ln.cn,mo.cn,nm.cn,nx.cn,qh.cn,sc.cn,sd.cn,sh.cn,sn.cn,sx.cn,tj.cn,tw.cn,xj.cn,xz.cn,yn.cn,zj.cn,co,com.co,edu.co,gov.co,mil.co,net.co,nom.co,org.co,com,coop,cr,ac.cr,co.cr,ed.cr,fi.cr,go.cr,or.cr,sa.cr,cu,com.cu,edu.cu,gob.cu,inf.cu,nat.cu,net.cu,org.cu,cv,com.cv,edu.cv,id.cv,int.cv,net.cv,nome.cv,org.cv,publ.cv,cw,com.cw,edu.cw,net.cw,org.cw,cx,gov.cx,cy,ac.cy,biz.cy,com.cy,ekloges.cy,gov.cy,ltd.cy,mil.cy,net.cy,org.cy,press.cy,pro.cy,tm.cy,cz,gov.cz,de,dj,dk,dm,co.dm,com.dm,edu.dm,gov.dm,net.dm,org.dm,do,art.do,com.do,edu.do,gob.do,gov.do,mil.do,net.do,org.do,sld.do,web.do,dz,art.dz,asso.dz,com.dz,edu.dz,gov.dz,net.dz,org.dz,pol.dz,soc.dz,tm.dz,ec,abg.ec,adm.ec,agron.ec,arqt.ec,art.ec,bar.ec,chef.ec,com.ec,cont.ec,cpa.ec,cue.ec,dent.ec,dgn.ec,disco.ec,doc.ec,edu.ec,eng.ec,esm.ec,fin.ec,fot.ec,gal.ec,gob.ec,gov.ec,gye.ec,ibr.ec,info.ec,k12.ec,lat.ec,loj.ec,med.ec,mil.ec,mktg.ec,mon.ec,net.ec,ntr.ec,odont.ec,org.ec,pro.ec,prof.ec,psic.ec,psiq.ec,pub.ec,rio.ec,rrpp.ec,sal.ec,tech.ec,tul.ec,tur.ec,uio.ec,vet.ec,xxx.ec,edu,ee,aip.ee,com.ee,edu.ee,fie.ee,gov.ee,lib.ee,med.ee,org.ee,pri.ee,riik.ee,eg,ac.eg,com.eg,edu.eg,eun.eg,gov.eg,info.eg,me.eg,mil.eg,name.eg,net.eg,org.eg,sci.eg,sport.eg,tv.eg,*.er,es,com.es,edu.es,gob.es,nom.es,org.es,et,biz.et,com.et,edu.et,gov.et,info.et,name.et,net.et,org.et,eu,fi,aland.fi,fj,ac.fj,biz.fj,com.fj,edu.fj,gov.fj,id.fj,info.fj,mil.fj,name.fj,net.fj,org.fj,pro.fj,*.fk,fm,com.fm,edu.fm,net.fm,org.fm,fo,fr,asso.fr,com.fr,gouv.fr,nom.fr,prd.fr,tm.fr,avoues.fr,cci.fr,greta.fr,huissier-justice.fr,ga,gb,gd,edu.gd,gov.gd,ge,com.ge,cyb.ge,edu.ge,gov.ge,llc.ge,net.ge,online.ge,org.ge,pvt.ge,school.ge,tnx.ge,gf,gg,co.gg,net.gg,org.gg,gh,biz.gh,com.gh,edu.gh,gov.gh,mil.gh,net.gh,org.gh,gi,com.gi,edu.gi,gov.gi,ltd.gi,mod.gi,org.gi,gl,co.gl,com.gl,edu.gl,net.gl,org.gl,gm,gn,ac.gn,com.gn,edu.gn,gov.gn,net.gn,org.gn,gov,gp,asso.gp,com.gp,edu.gp,mobi.gp,net.gp,org.gp,gq,gr,com.gr,edu.gr,gov.gr,net.gr,org.gr,gs,gt,com.gt,edu.gt,gob.gt,ind.gt,mil.gt,net.gt,org.gt,gu,com.gu,edu.gu,gov.gu,guam.gu,info.gu,net.gu,org.gu,web.gu,gw,gy,co.gy,com.gy,edu.gy,gov.gy,net.gy,org.gy,hk,com.hk,edu.hk,gov.hk,idv.hk,net.hk,org.hk,hm,hn,com.hn,edu.hn,gob.hn,mil.hn,net.hn,org.hn,hr,com.hr,from.hr,iz.hr,name.hr,ht,adult.ht,art.ht,asso.ht,com.ht,coop.ht,edu.ht,firm.ht,gouv.ht,info.ht,med.ht,net.ht,org.ht,perso.ht,pol.ht,pro.ht,rel.ht,shop.ht,hu,2000.hu,agrar.hu,bolt.hu,casino.hu,city.hu,co.hu,erotica.hu,erotika.hu,film.hu,forum.hu,games.hu,hotel.hu,info.hu,ingatlan.hu,jogasz.hu,konyvelo.hu,lakas.hu,media.hu,news.hu,org.hu,priv.hu,reklam.hu,sex.hu,shop.hu,sport.hu,suli.hu,szex.hu,tm.hu,tozsde.hu,utazas.hu,video.hu,id,ac.id,ai.id,biz.id,co.id,desa.id,go.id,kop.id,mil.id,my.id,net.id,or.id,ponpes.id,sch.id,web.id,ie,gov.ie,il,ac.il,co.il,gov.il,idf.il,k12.il,muni.il,net.il,org.il,im,ac.im,co.im,ltd.co.im,plc.co.im,com.im,net.im,org.im,tt.im,tv.im,in,5g.in,6g.in,ac.in,aero.in,ai.in,alumni.in,am.in,bank.in,bihar.in,biz.in,business.in,ca.in,cn.in,co.in,com.in,coop.in,cs.in,delhi.in,dr.in,edu.in,er.in,fin.in,firm.in,gen.in,gov.in,gujarat.in,ind.in,info.in,int.in,internet.in,io.in,me.in,mil.in,net.in,nic.in,org.in,pg.in,post.in,pro.in,res.in,school.in,travel.in,tv.in,ub.in,uk.in,up.in,us.in,info,int,eu.int,io,co.io,com.io,edu.io,gov.io,mil.io,net.io,nom.io,org.io,iq,com.iq,edu.iq,gov.iq,mil.iq,net.iq,org.iq,ir,ac.ir,co.ir,gov.ir,id.ir,net.ir,org.ir,sch.ir,is,it,edu.it,gov.it,abr.it,abruzzo.it,aosta-valley.it,aostavalley.it,bas.it,basilicata.it,cal.it,calabria.it,cam.it,campania.it,emilia-romagna.it,emiliaromagna.it,emr.it,friuli-v-giulia.it,friuli-ve-giulia.it,friuli-vegiulia.it,friuli-venezia-giulia.it,friuli-veneziagiulia.it,friuli-vgiulia.it,friuliv-giulia.it,friulive-giulia.it,friulivegiulia.it,friulivenezia-giulia.it,friuliveneziagiulia.it,friulivgiulia.it,fvg.it,laz.it,lazio.it,lig.it,liguria.it,lom.it,lombardia.it,lombardy.it,lucania.it,mar.it,marche.it,mol.it,molise.it,piedmont.it,piemonte.it,pmn.it,pug.it,puglia.it,sar.it,sardegna.it,sardinia.it,sic.it,sicilia.it,sicily.it,taa.it,tos.it,toscana.it,trentin-sud-tirol.it,trentin-sudtirol.it,trentin-sued-tirol.it,trentin-suedtirol.it,trentino-a-adige.it,trentino-aadige.it,trentino-alto-adige.it,trentino-altoadige.it,trentino-s-tirol.it,trentino-stirol.it,trentino-sud-tirol.it,trentino-sudtirol.it,trentino-sued-tirol.it,trentino-suedtirol.it,trentinoa-adige.it,trentinoaadige.it,trentinoalto-adige.it,trentinoaltoadige.it,trentinos-tirol.it,trentinostirol.it,trentinosud-tirol.it,trentinosued-tirol.it,trentinosuedtirol.it,trentinsud-tirol.it,trentinsudtirol.it,trentinsued-tirol.it,trentinsuedtirol.it,tuscany.it,umb.it,umbria.it,val-d-aosta.it,val-daosta.it,vald-aosta.it,valle-aosta.it,valle-d-aosta.it,valle-daosta.it,valleaosta.it,valled-aosta.it,valledaosta.it,vallee-aoste.it,vallee-d-aoste.it,valleeaoste.it,valleedaoste.it,vao.it,vda.it,ven.it,veneto.it,ag.it,agrigento.it,al.it,alessandria.it,alto-adige.it,altoadige.it,an.it,ancona.it,andria-barletta-trani.it,andria-trani-barletta.it,andriabarlettatrani.it,andriatranibarletta.it,ao.it,aosta.it,aoste.it,ap.it,aq.it,ar.it,arezzo.it,ascoli-piceno.it,ascolipiceno.it,asti.it,at.it,av.it,avellino.it,ba.it,balsan.it,balsan-sudtirol.it,balsan-suedtirol.it,bari.it,barletta-trani-andria.it,barlettatraniandria.it,belluno.it,benevento.it,bergamo.it,bg.it,bi.it,biella.it,bl.it,bn.it,bo.it,bologna.it,bolzano.it,bolzano-altoadige.it,bozen.it,bozen-sudtirol.it,bozen-suedtirol.it,br.it,brescia.it,brindisi.it,bs.it,bt.it,bulsan.it,bulsan-sudtirol.it,bulsan-suedtirol.it,bz.it,ca.it,cagliari.it,caltanissetta.it,campidano-medio.it,campidanomedio.it,campobasso.it,carbonia-iglesias.it,carboniaiglesias.it,carrara-massa.it,carraramassa.it,caserta.it,catania.it,catanzaro.it,cb.it,ce.it,cesena-forli.it,cesenaforli.it,ch.it,chieti.it,ci.it,cl.it,cn.it,co.it,como.it,cosenza.it,cr.it,cremona.it,crotone.it,cs.it,ct.it,cuneo.it,cz.it,dell-ogliastra.it,dellogliastra.it,en.it,enna.it,fc.it,fe.it,fermo.it,ferrara.it,fg.it,fi.it,firenze.it,florence.it,fm.it,foggia.it,forli-cesena.it,forlicesena.it,fr.it,frosinone.it,ge.it,genoa.it,genova.it,go.it,gorizia.it,gr.it,grosseto.it,iglesias-carbonia.it,iglesiascarbonia.it,im.it,imperia.it,is.it,isernia.it,kr.it,la-spezia.it,laquila.it,laspezia.it,latina.it,lc.it,le.it,lecce.it,lecco.it,li.it,livorno.it,lo.it,lodi.it,lt.it,lu.it,lucca.it,macerata.it,mantova.it,massa-carrara.it,massacarrara.it,matera.it,mb.it,mc.it,me.it,medio-campidano.it,mediocampidano.it,messina.it,mi.it,milan.it,milano.it,mn.it,mo.it,modena.it,monza.it,monza-brianza.it,monza-e-della-brianza.it,monzabrianza.it,monzaebrianza.it,monzaedellabrianza.it,ms.it,mt.it,na.it,naples.it,napoli.it,no.it,novara.it,nu.it,nuoro.it,og.it,ogliastra.it,olbia-tempio.it,olbiatempio.it,or.it,oristano.it,ot.it,pa.it,padova.it,padua.it,palermo.it,parma.it,pavia.it,pc.it,pd.it,pe.it,perugia.it,pesaro-urbino.it,pesarourbino.it,pescara.it,pg.it,pi.it,piacenza.it,pisa.it,pistoia.it,pn.it,po.it,pordenone.it,potenza.it,pr.it,prato.it,pt.it,pu.it,pv.it,pz.it,ra.it,ragusa.it,ravenna.it,rc.it,re.it,reggio-calabria.it,reggio-emilia.it,reggiocalabria.it,reggioemilia.it,rg.it,ri.it,rieti.it,rimini.it,rm.it,rn.it,ro.it,roma.it,rome.it,rovigo.it,sa.it,salerno.it,sassari.it,savona.it,si.it,siena.it,siracusa.it,so.it,sondrio.it,sp.it,sr.it,ss.it,su.it,sud-sardegna.it,sudsardegna.it,suedtirol.it,sv.it,ta.it,taranto.it,te.it,tempio-olbia.it,tempioolbia.it,teramo.it,terni.it,tn.it,to.it,torino.it,tp.it,tr.it,trani-andria-barletta.it,trani-barletta-andria.it,traniandriabarletta.it,tranibarlettaandria.it,trapani.it,trentino.it,trento.it,treviso.it,trieste.it,ts.it,turin.it,tv.it,ud.it,udine.it,urbino-pesaro.it,urbinopesaro.it,va.it,varese.it,vb.it,vc.it,ve.it,venezia.it,venice.it,verbania.it,verbano-cusio-ossola.it,vercelli.it,verona.it,vi.it,vibo-valentia.it,vibovalentia.it,vicenza.it,viterbo.it,vr.it,vs.it,vt.it,vv.it,je,co.je,net.je,org.je,*.jm,jo,agri.jo,ai.jo,com.jo,edu.jo,eng.jo,fm.jo,gov.jo,mil.jo,net.jo,org.jo,per.jo,phd.jo,sch.jo,tv.jo,jobs,jp,ac.jp,ad.jp,co.jp,ed.jp,go.jp,gr.jp,lg.jp,ne.jp,or.jp,aichi.jp,akita.jp,aomori.jp,chiba.jp,ehime.jp,fukui.jp,fukuoka.jp,fukushima.jp,gifu.jp,gunma.jp,hiroshima.jp,hokkaido.jp,hyogo.jp,ibaraki.jp,ishikawa.jp,iwate.jp,kagawa.jp,kagoshima.jp,kanagawa.jp,kochi.jp,kumamoto.jp,kyoto.jp,mie.jp,miyagi.jp,miyazaki.jp,nagano.jp,nagasaki.jp,nara.jp,niigata.jp,oita.jp,okayama.jp,okinawa.jp,osaka.jp,saga.jp,saitama.jp,shiga.jp,shimane.jp,shizuoka.jp,tochigi.jp,tokushima.jp,tokyo.jp,tottori.jp,toyama.jp,wakayama.jp,yamagata.jp,yamaguchi.jp,yamanashi.jp,*.kawasaki.jp,!city.kawasaki.jp,*.kitakyushu.jp,!city.kitakyushu.jp,*.kobe.jp,!city.kobe.jp,*.nagoya.jp,!city.nagoya.jp,*.sapporo.jp,!city.sapporo.jp,*.sendai.jp,!city.sendai.jp,*.yokohama.jp,!city.yokohama.jp,aisai.aichi.jp,ama.aichi.jp,anjo.aichi.jp,asuke.aichi.jp,chiryu.aichi.jp,chita.aichi.jp,fuso.aichi.jp,gamagori.aichi.jp,handa.aichi.jp,hazu.aichi.jp,hekinan.aichi.jp,higashiura.aichi.jp,ichinomiya.aichi.jp,inazawa.aichi.jp,inuyama.aichi.jp,isshiki.aichi.jp,iwakura.aichi.jp,kanie.aichi.jp,kariya.aichi.jp,kasugai.aichi.jp,kira.aichi.jp,kiyosu.aichi.jp,komaki.aichi.jp,konan.aichi.jp,kota.aichi.jp,mihama.aichi.jp,miyoshi.aichi.jp,nishio.aichi.jp,nisshin.aichi.jp,obu.aichi.jp,oguchi.aichi.jp,oharu.aichi.jp,okazaki.aichi.jp,owariasahi.aichi.jp,seto.aichi.jp,shikatsu.aichi.jp,shinshiro.aichi.jp,shitara.aichi.jp,tahara.aichi.jp,takahama.aichi.jp,tobishima.aichi.jp,toei.aichi.jp,togo.aichi.jp,tokai.aichi.jp,tokoname.aichi.jp,toyoake.aichi.jp,toyohashi.aichi.jp,toyokawa.aichi.jp,toyone.aichi.jp,toyota.aichi.jp,tsushima.aichi.jp,yatomi.aichi.jp,akita.akita.jp,daisen.akita.jp,fujisato.akita.jp,gojome.akita.jp,hachirogata.akita.jp,happou.akita.jp,higashinaruse.akita.jp,honjo.akita.jp,honjyo.akita.jp,ikawa.akita.jp,kamikoani.akita.jp,kamioka.akita.jp,katagami.akita.jp,kazuno.akita.jp,kitaakita.akita.jp,kosaka.akita.jp,kyowa.akita.jp,misato.akita.jp,mitane.akita.jp,moriyoshi.akita.jp,nikaho.akita.jp,noshiro.akita.jp,odate.akita.jp,oga.akita.jp,ogata.akita.jp,semboku.akita.jp,yokote.akita.jp,yurihonjo.akita.jp,aomori.aomori.jp,gonohe.aomori.jp,hachinohe.aomori.jp,hashikami.aomori.jp,hiranai.aomori.jp,hirosaki.aomori.jp,itayanagi.aomori.jp,kuroishi.aomori.jp,misawa.aomori.jp,mutsu.aomori.jp,nakadomari.aomori.jp,noheji.aomori.jp,oirase.aomori.jp,owani.aomori.jp,rokunohe.aomori.jp,sannohe.aomori.jp,shichinohe.aomori.jp,shingo.aomori.jp,takko.aomori.jp,towada.aomori.jp,tsugaru.aomori.jp,tsuruta.aomori.jp,abiko.chiba.jp,asahi.chiba.jp,chonan.chiba.jp,chosei.chiba.jp,choshi.chiba.jp,chuo.chiba.jp,funabashi.chiba.jp,futtsu.chiba.jp,hanamigawa.chiba.jp,ichihara.chiba.jp,ichikawa.chiba.jp,ichinomiya.chiba.jp,inzai.chiba.jp,isumi.chiba.jp,kamagaya.chiba.jp,kamogawa.chiba.jp,kashiwa.chiba.jp,katori.chiba.jp,katsuura.chiba.jp,kimitsu.chiba.jp,kisarazu.chiba.jp,kozaki.chiba.jp,kujukuri.chiba.jp,kyonan.chiba.jp,matsudo.chiba.jp,midori.chiba.jp,mihama.chiba.jp,minamiboso.chiba.jp,mobara.chiba.jp,mutsuzawa.chiba.jp,nagara.chiba.jp,nagareyama.chiba.jp,narashino.chiba.jp,narita.chiba.jp,noda.chiba.jp,oamishirasato.chiba.jp,omigawa.chiba.jp,onjuku.chiba.jp,otaki.chiba.jp,sakae.chiba.jp,sakura.chiba.jp,shimofusa.chiba.jp,shirako.chiba.jp,shiroi.chiba.jp,shisui.chiba.jp,sodegaura.chiba.jp,sosa.chiba.jp,tako.chiba.jp,tateyama.chiba.jp,togane.chiba.jp,tohnosho.chiba.jp,tomisato.chiba.jp,urayasu.chiba.jp,yachimata.chiba.jp,yachiyo.chiba.jp,yokaichiba.chiba.jp,yokoshibahikari.chiba.jp,yotsukaido.chiba.jp,ainan.ehime.jp,honai.ehime.jp,ikata.ehime.jp,imabari.ehime.jp,iyo.ehime.jp,kamijima.ehime.jp,kihoku.ehime.jp,kumakogen.ehime.jp,masaki.ehime.jp,matsuno.ehime.jp,matsuyama.ehime.jp,namikata.ehime.jp,niihama.ehime.jp,ozu.ehime.jp,saijo.ehime.jp,seiyo.ehime.jp,shikokuchuo.ehime.jp,tobe.ehime.jp,toon.ehime.jp,uchiko.ehime.jp,uwajima.ehime.jp,yawatahama.ehime.jp,echizen.fukui.jp,eiheiji.fukui.jp,fukui.fukui.jp,ikeda.fukui.jp,katsuyama.fukui.jp,mihama.fukui.jp,minamiechizen.fukui.jp,obama.fukui.jp,ohi.fukui.jp,ono.fukui.jp,sabae.fukui.jp,sakai.fukui.jp,takahama.fukui.jp,tsuruga.fukui.jp,wakasa.fukui.jp,ashiya.fukuoka.jp,buzen.fukuoka.jp,chikugo.fukuoka.jp,chikuho.fukuoka.jp,chikujo.fukuoka.jp,chikushino.fukuoka.jp,chikuzen.fukuoka.jp,chuo.fukuoka.jp,dazaifu.fukuoka.jp,fukuchi.fukuoka.jp,hakata.fukuoka.jp,higashi.fukuoka.jp,hirokawa.fukuoka.jp,hisayama.fukuoka.jp,iizuka.fukuoka.jp,inatsuki.fukuoka.jp,kaho.fukuoka.jp,kasuga.fukuoka.jp,kasuya.fukuoka.jp,kawara.fukuoka.jp,keisen.fukuoka.jp,koga.fukuoka.jp,kurate.fukuoka.jp,kurogi.fukuoka.jp,kurume.fukuoka.jp,minami.fukuoka.jp,miyako.fukuoka.jp,miyama.fukuoka.jp,miyawaka.fukuoka.jp,mizumaki.fukuoka.jp,munakata.fukuoka.jp,nakagawa.fukuoka.jp,nakama.fukuoka.jp,nishi.fukuoka.jp,nogata.fukuoka.jp,ogori.fukuoka.jp,okagaki.fukuoka.jp,okawa.fukuoka.jp,oki.fukuoka.jp,omuta.fukuoka.jp,onga.fukuoka.jp,onojo.fukuoka.jp,oto.fukuoka.jp,saigawa.fukuoka.jp,sasaguri.fukuoka.jp,shingu.fukuoka.jp,shinyoshitomi.fukuoka.jp,shonai.fukuoka.jp,soeda.fukuoka.jp,sue.fukuoka.jp,tachiarai.fukuoka.jp,tagawa.fukuoka.jp,takata.fukuoka.jp,toho.fukuoka.jp,toyotsu.fukuoka.jp,tsuiki.fukuoka.jp,ukiha.fukuoka.jp,umi.fukuoka.jp,usui.fukuoka.jp,yamada.fukuoka.jp,yame.fukuoka.jp,yanagawa.fukuoka.jp,yukuhashi.fukuoka.jp,aizubange.fukushima.jp,aizumisato.fukushima.jp,aizuwakamatsu.fukushima.jp,asakawa.fukushima.jp,bandai.fukushima.jp,date.fukushima.jp,fukushima.fukushima.jp,furudono.fukushima.jp,futaba.fukushima.jp,hanawa.fukushima.jp,higashi.fukushima.jp,hirata.fukushima.jp,hirono.fukushima.jp,iitate.fukushima.jp,inawashiro.fukushima.jp,ishikawa.fukushima.jp,iwaki.fukushima.jp,izumizaki.fukushima.jp,kagamiishi.fukushima.jp,kaneyama.fukushima.jp,kawamata.fukushima.jp,kitakata.fukushima.jp,kitashiobara.fukushima.jp,koori.fukushima.jp,koriyama.fukushima.jp,kunimi.fukushima.jp,miharu.fukushima.jp,mishima.fukushima.jp,namie.fukushima.jp,nango.fukushima.jp,nishiaizu.fukushima.jp,nishigo.fukushima.jp,okuma.fukushima.jp,omotego.fukushima.jp,ono.fukushima.jp,otama.fukushima.jp,samegawa.fukushima.jp,shimogo.fukushima.jp,shirakawa.fukushima.jp,showa.fukushima.jp,soma.fukushima.jp,sukagawa.fukushima.jp,taishin.fukushima.jp,tamakawa.fukushima.jp,tanagura.fukushima.jp,tenei.fukushima.jp,yabuki.fukushima.jp,yamato.fukushima.jp,yamatsuri.fukushima.jp,yanaizu.fukushima.jp,yugawa.fukushima.jp,anpachi.gifu.jp,ena.gifu.jp,gifu.gifu.jp,ginan.gifu.jp,godo.gifu.jp,gujo.gifu.jp,hashima.gifu.jp,hichiso.gifu.jp,hida.gifu.jp,higashishirakawa.gifu.jp,ibigawa.gifu.jp,ikeda.gifu.jp,kakamigahara.gifu.jp,kani.gifu.jp,kasahara.gifu.jp,kasamatsu.gifu.jp,kawaue.gifu.jp,kitagata.gifu.jp,mino.gifu.jp,minokamo.gifu.jp,mitake.gifu.jp,mizunami.gifu.jp,motosu.gifu.jp,nakatsugawa.gifu.jp,ogaki.gifu.jp,sakahogi.gifu.jp,seki.gifu.jp,sekigahara.gifu.jp,shirakawa.gifu.jp,tajimi.gifu.jp,takayama.gifu.jp,tarui.gifu.jp,toki.gifu.jp,tomika.gifu.jp,wanouchi.gifu.jp,yamagata.gifu.jp,yaotsu.gifu.jp,yoro.gifu.jp,annaka.gunma.jp,chiyoda.gunma.jp,fujioka.gunma.jp,higashiagatsuma.gunma.jp,isesaki.gunma.jp,itakura.gunma.jp,kanna.gunma.jp,kanra.gunma.jp,katashina.gunma.jp,kawaba.gunma.jp,kiryu.gunma.jp,kusatsu.gunma.jp,maebashi.gunma.jp,meiwa.gunma.jp,midori.gunma.jp,minakami.gunma.jp,naganohara.gunma.jp,nakanojo.gunma.jp,nanmoku.gunma.jp,numata.gunma.jp,oizumi.gunma.jp,ora.gunma.jp,ota.gunma.jp,shibukawa.gunma.jp,shimonita.gunma.jp,shinto.gunma.jp,showa.gunma.jp,takasaki.gunma.jp,takayama.gunma.jp,tamamura.gunma.jp,tatebayashi.gunma.jp,tomioka.gunma.jp,tsukiyono.gunma.jp,tsumagoi.gunma.jp,ueno.gunma.jp,yoshioka.gunma.jp,asaminami.hiroshima.jp,daiwa.hiroshima.jp,etajima.hiroshima.jp,fuchu.hiroshima.jp,fukuyama.hiroshima.jp,hatsukaichi.hiroshima.jp,higashihiroshima.hiroshima.jp,hongo.hiroshima.jp,jinsekikogen.hiroshima.jp,kaita.hiroshima.jp,kui.hiroshima.jp,kumano.hiroshima.jp,kure.hiroshima.jp,mihara.hiroshima.jp,miyoshi.hiroshima.jp,naka.hiroshima.jp,onomichi.hiroshima.jp,osakikamijima.hiroshima.jp,otake.hiroshima.jp,saka.hiroshima.jp,sera.hiroshima.jp,seranishi.hiroshima.jp,shinichi.hiroshima.jp,shobara.hiroshima.jp,takehara.hiroshima.jp,abashiri.hokkaido.jp,abira.hokkaido.jp,aibetsu.hokkaido.jp,akabira.hokkaido.jp,akkeshi.hokkaido.jp,asahikawa.hokkaido.jp,ashibetsu.hokkaido.jp,ashoro.hokkaido.jp,assabu.hokkaido.jp,atsuma.hokkaido.jp,bibai.hokkaido.jp,biei.hokkaido.jp,bifuka.hokkaido.jp,bihoro.hokkaido.jp,biratori.hokkaido.jp,chippubetsu.hokkaido.jp,chitose.hokkaido.jp,date.hokkaido.jp,ebetsu.hokkaido.jp,embetsu.hokkaido.jp,eniwa.hokkaido.jp,erimo.hokkaido.jp,esan.hokkaido.jp,esashi.hokkaido.jp,fukagawa.hokkaido.jp,fukushima.hokkaido.jp,furano.hokkaido.jp,furubira.hokkaido.jp,haboro.hokkaido.jp,hakodate.hokkaido.jp,hamatonbetsu.hokkaido.jp,hidaka.hokkaido.jp,higashikagura.hokkaido.jp,higashikawa.hokkaido.jp,hiroo.hokkaido.jp,hokuryu.hokkaido.jp,hokuto.hokkaido.jp,honbetsu.hokkaido.jp,horokanai.hokkaido.jp,horonobe.hokkaido.jp,ikeda.hokkaido.jp,imakane.hokkaido.jp,ishikari.hokkaido.jp,iwamizawa.hokkaido.jp,iwanai.hokkaido.jp,kamifurano.hokkaido.jp,kamikawa.hokkaido.jp,kamishihoro.hokkaido.jp,kamisunagawa.hokkaido.jp,kamoenai.hokkaido.jp,kayabe.hokkaido.jp,kembuchi.hokkaido.jp,kikonai.hokkaido.jp,kimobetsu.hokkaido.jp,kitahiroshima.hokkaido.jp,kitami.hokkaido.jp,kiyosato.hokkaido.jp,koshimizu.hokkaido.jp,kunneppu.hokkaido.jp,kuriyama.hokkaido.jp,kuromatsunai.hokkaido.jp,kushiro.hokkaido.jp,kutchan.hokkaido.jp,kyowa.hokkaido.jp,mashike.hokkaido.jp,matsumae.hokkaido.jp,mikasa.hokkaido.jp,minamifurano.hokkaido.jp,mombetsu.hokkaido.jp,moseushi.hokkaido.jp,mukawa.hokkaido.jp,muroran.hokkaido.jp,naie.hokkaido.jp,nakagawa.hokkaido.jp,nakasatsunai.hokkaido.jp,nakatombetsu.hokkaido.jp,nanae.hokkaido.jp,nanporo.hokkaido.jp,nayoro.hokkaido.jp,nemuro.hokkaido.jp,niikappu.hokkaido.jp,niki.hokkaido.jp,nishiokoppe.hokkaido.jp,noboribetsu.hokkaido.jp,numata.hokkaido.jp,obihiro.hokkaido.jp,obira.hokkaido.jp,oketo.hokkaido.jp,okoppe.hokkaido.jp,otaru.hokkaido.jp,otobe.hokkaido.jp,otofuke.hokkaido.jp,otoineppu.hokkaido.jp,oumu.hokkaido.jp,ozora.hokkaido.jp,pippu.hokkaido.jp,rankoshi.hokkaido.jp,rebun.hokkaido.jp,rikubetsu.hokkaido.jp,rishiri.hokkaido.jp,rishirifuji.hokkaido.jp,saroma.hokkaido.jp,sarufutsu.hokkaido.jp,shakotan.hokkaido.jp,shari.hokkaido.jp,shibecha.hokkaido.jp,shibetsu.hokkaido.jp,shikabe.hokkaido.jp,shikaoi.hokkaido.jp,shimamaki.hokkaido.jp,shimizu.hokkaido.jp,shimokawa.hokkaido.jp,shinshinotsu.hokkaido.jp,shintoku.hokkaido.jp,shiranuka.hokkaido.jp,shiraoi.hokkaido.jp,shiriuchi.hokkaido.jp,sobetsu.hokkaido.jp,sunagawa.hokkaido.jp,taiki.hokkaido.jp,takasu.hokkaido.jp,takikawa.hokkaido.jp,takinoue.hokkaido.jp,teshikaga.hokkaido.jp,tobetsu.hokkaido.jp,tohma.hokkaido.jp,tomakomai.hokkaido.jp,tomari.hokkaido.jp,toya.hokkaido.jp,toyako.hokkaido.jp,toyotomi.hokkaido.jp,toyoura.hokkaido.jp,tsubetsu.hokkaido.jp,tsukigata.hokkaido.jp,urakawa.hokkaido.jp,urausu.hokkaido.jp,uryu.hokkaido.jp,utashinai.hokkaido.jp,wakkanai.hokkaido.jp,wassamu.hokkaido.jp,yakumo.hokkaido.jp,yoichi.hokkaido.jp,aioi.hyogo.jp,akashi.hyogo.jp,ako.hyogo.jp,amagasaki.hyogo.jp,aogaki.hyogo.jp,asago.hyogo.jp,ashiya.hyogo.jp,awaji.hyogo.jp,fukusaki.hyogo.jp,goshiki.hyogo.jp,harima.hyogo.jp,himeji.hyogo.jp,ichikawa.hyogo.jp,inagawa.hyogo.jp,itami.hyogo.jp,kakogawa.hyogo.jp,kamigori.hyogo.jp,kamikawa.hyogo.jp,kasai.hyogo.jp,kasuga.hyogo.jp,kawanishi.hyogo.jp,miki.hyogo.jp,minamiawaji.hyogo.jp,nishinomiya.hyogo.jp,nishiwaki.hyogo.jp,ono.hyogo.jp,sanda.hyogo.jp,sannan.hyogo.jp,sasayama.hyogo.jp,sayo.hyogo.jp,shingu.hyogo.jp,shinonsen.hyogo.jp,shiso.hyogo.jp,sumoto.hyogo.jp,taishi.hyogo.jp,taka.hyogo.jp,takarazuka.hyogo.jp,takasago.hyogo.jp,takino.hyogo.jp,tamba.hyogo.jp,tatsuno.hyogo.jp,toyooka.hyogo.jp,yabu.hyogo.jp,yashiro.hyogo.jp,yoka.hyogo.jp,yokawa.hyogo.jp,ami.ibaraki.jp,asahi.ibaraki.jp,bando.ibaraki.jp,chikusei.ibaraki.jp,daigo.ibaraki.jp,fujishiro.ibaraki.jp,hitachi.ibaraki.jp,hitachinaka.ibaraki.jp,hitachiomiya.ibaraki.jp,hitachiota.ibaraki.jp,ibaraki.ibaraki.jp,ina.ibaraki.jp,inashiki.ibaraki.jp,itako.ibaraki.jp,iwama.ibaraki.jp,joso.ibaraki.jp,kamisu.ibaraki.jp,kasama.ibaraki.jp,kashima.ibaraki.jp,kasumigaura.ibaraki.jp,koga.ibaraki.jp,miho.ibaraki.jp,mito.ibaraki.jp,moriya.ibaraki.jp,naka.ibaraki.jp,namegata.ibaraki.jp,oarai.ibaraki.jp,ogawa.ibaraki.jp,omitama.ibaraki.jp,ryugasaki.ibaraki.jp,sakai.ibaraki.jp,sakuragawa.ibaraki.jp,shimodate.ibaraki.jp,shimotsuma.ibaraki.jp,shirosato.ibaraki.jp,sowa.ibaraki.jp,suifu.ibaraki.jp,takahagi.ibaraki.jp,tamatsukuri.ibaraki.jp,tokai.ibaraki.jp,tomobe.ibaraki.jp,tone.ibaraki.jp,toride.ibaraki.jp,tsuchiura.ibaraki.jp,tsukuba.ibaraki.jp,uchihara.ibaraki.jp,ushiku.ibaraki.jp,yachiyo.ibaraki.jp,yamagata.ibaraki.jp,yawara.ibaraki.jp,yuki.ibaraki.jp,anamizu.ishikawa.jp,hakui.ishikawa.jp,hakusan.ishikawa.jp,kaga.ishikawa.jp,kahoku.ishikawa.jp,kanazawa.ishikawa.jp,kawakita.ishikawa.jp,komatsu.ishikawa.jp,nakanoto.ishikawa.jp,nanao.ishikawa.jp,nomi.ishikawa.jp,nonoichi.ishikawa.jp,noto.ishikawa.jp,shika.ishikawa.jp,suzu.ishikawa.jp,tsubata.ishikawa.jp,tsurugi.ishikawa.jp,uchinada.ishikawa.jp,wajima.ishikawa.jp,fudai.iwate.jp,fujisawa.iwate.jp,hanamaki.iwate.jp,hiraizumi.iwate.jp,hirono.iwate.jp,ichinohe.iwate.jp,ichinoseki.iwate.jp,iwaizumi.iwate.jp,iwate.iwate.jp,joboji.iwate.jp,kamaishi.iwate.jp,kanegasaki.iwate.jp,karumai.iwate.jp,kawai.iwate.jp,kitakami.iwate.jp,kuji.iwate.jp,kunohe.iwate.jp,kuzumaki.iwate.jp,miyako.iwate.jp,mizusawa.iwate.jp,morioka.iwate.jp,ninohe.iwate.jp,noda.iwate.jp,ofunato.iwate.jp,oshu.iwate.jp,otsuchi.iwate.jp,rikuzentakata.iwate.jp,shiwa.iwate.jp,shizukuishi.iwate.jp,sumita.iwate.jp,tanohata.iwate.jp,tono.iwate.jp,yahaba.iwate.jp,yamada.iwate.jp,ayagawa.kagawa.jp,higashikagawa.kagawa.jp,kanonji.kagawa.jp,kotohira.kagawa.jp,manno.kagawa.jp,marugame.kagawa.jp,mitoyo.kagawa.jp,naoshima.kagawa.jp,sanuki.kagawa.jp,tadotsu.kagawa.jp,takamatsu.kagawa.jp,tonosho.kagawa.jp,uchinomi.kagawa.jp,utazu.kagawa.jp,zentsuji.kagawa.jp,akune.kagoshima.jp,amami.kagoshima.jp,hioki.kagoshima.jp,isa.kagoshima.jp,isen.kagoshima.jp,izumi.kagoshima.jp,kagoshima.kagoshima.jp,kanoya.kagoshima.jp,kawanabe.kagoshima.jp,kinko.kagoshima.jp,kouyama.kagoshima.jp,makurazaki.kagoshima.jp,matsumoto.kagoshima.jp,minamitane.kagoshima.jp,nakatane.kagoshima.jp,nishinoomote.kagoshima.jp,satsumasendai.kagoshima.jp,soo.kagoshima.jp,tarumizu.kagoshima.jp,yusui.kagoshima.jp,aikawa.kanagawa.jp,atsugi.kanagawa.jp,ayase.kanagawa.jp,chigasaki.kanagawa.jp,ebina.kanagawa.jp,fujisawa.kanagawa.jp,hadano.kanagawa.jp,hakone.kanagawa.jp,hiratsuka.kanagawa.jp,isehara.kanagawa.jp,kaisei.kanagawa.jp,kamakura.kanagawa.jp,kiyokawa.kanagawa.jp,matsuda.kanagawa.jp,minamiashigara.kanagawa.jp,miura.kanagawa.jp,nakai.kanagawa.jp,ninomiya.kanagawa.jp,odawara.kanagawa.jp,oi.kanagawa.jp,oiso.kanagawa.jp,sagamihara.kanagawa.jp,samukawa.kanagawa.jp,tsukui.kanagawa.jp,yamakita.kanagawa.jp,yamato.kanagawa.jp,yokosuka.kanagawa.jp,yugawara.kanagawa.jp,zama.kanagawa.jp,zushi.kanagawa.jp,aki.kochi.jp,geisei.kochi.jp,hidaka.kochi.jp,higashitsuno.kochi.jp,ino.kochi.jp,kagami.kochi.jp,kami.kochi.jp,kitagawa.kochi.jp,kochi.kochi.jp,mihara.kochi.jp,motoyama.kochi.jp,muroto.kochi.jp,nahari.kochi.jp,nakamura.kochi.jp,nankoku.kochi.jp,nishitosa.kochi.jp,niyodogawa.kochi.jp,ochi.kochi.jp,okawa.kochi.jp,otoyo.kochi.jp,otsuki.kochi.jp,sakawa.kochi.jp,sukumo.kochi.jp,susaki.kochi.jp,tosa.kochi.jp,tosashimizu.kochi.jp,toyo.kochi.jp,tsuno.kochi.jp,umaji.kochi.jp,yasuda.kochi.jp,yusuhara.kochi.jp,amakusa.kumamoto.jp,arao.kumamoto.jp,aso.kumamoto.jp,choyo.kumamoto.jp,gyokuto.kumamoto.jp,kamiamakusa.kumamoto.jp,kikuchi.kumamoto.jp,kumamoto.kumamoto.jp,mashiki.kumamoto.jp,mifune.kumamoto.jp,minamata.kumamoto.jp,minamioguni.kumamoto.jp,nagasu.kumamoto.jp,nishihara.kumamoto.jp,oguni.kumamoto.jp,ozu.kumamoto.jp,sumoto.kumamoto.jp,takamori.kumamoto.jp,uki.kumamoto.jp,uto.kumamoto.jp,yamaga.kumamoto.jp,yamato.kumamoto.jp,yatsushiro.kumamoto.jp,ayabe.kyoto.jp,fukuchiyama.kyoto.jp,higashiyama.kyoto.jp,ide.kyoto.jp,ine.kyoto.jp,joyo.kyoto.jp,kameoka.kyoto.jp,kamo.kyoto.jp,kita.kyoto.jp,kizu.kyoto.jp,kumiyama.kyoto.jp,kyotamba.kyoto.jp,kyotanabe.kyoto.jp,kyotango.kyoto.jp,maizuru.kyoto.jp,minami.kyoto.jp,minamiyamashiro.kyoto.jp,miyazu.kyoto.jp,muko.kyoto.jp,nagaokakyo.kyoto.jp,nakagyo.kyoto.jp,nantan.kyoto.jp,oyamazaki.kyoto.jp,sakyo.kyoto.jp,seika.kyoto.jp,tanabe.kyoto.jp,uji.kyoto.jp,ujitawara.kyoto.jp,wazuka.kyoto.jp,yamashina.kyoto.jp,yawata.kyoto.jp,asahi.mie.jp,inabe.mie.jp,ise.mie.jp,kameyama.mie.jp,kawagoe.mie.jp,kiho.mie.jp,kisosaki.mie.jp,kiwa.mie.jp,komono.mie.jp,kumano.mie.jp,kuwana.mie.jp,matsusaka.mie.jp,meiwa.mie.jp,mihama.mie.jp,minamiise.mie.jp,misugi.mie.jp,miyama.mie.jp,nabari.mie.jp,shima.mie.jp,suzuka.mie.jp,tado.mie.jp,taiki.mie.jp,taki.mie.jp,tamaki.mie.jp,toba.mie.jp,tsu.mie.jp,udono.mie.jp,ureshino.mie.jp,watarai.mie.jp,yokkaichi.mie.jp,furukawa.miyagi.jp,higashimatsushima.miyagi.jp,ishinomaki.miyagi.jp,iwanuma.miyagi.jp,kakuda.miyagi.jp,kami.miyagi.jp,kawasaki.miyagi.jp,marumori.miyagi.jp,matsushima.miyagi.jp,minamisanriku.miyagi.jp,misato.miyagi.jp,murata.miyagi.jp,natori.miyagi.jp,ogawara.miyagi.jp,ohira.miyagi.jp,onagawa.miyagi.jp,osaki.miyagi.jp,rifu.miyagi.jp,semine.miyagi.jp,shibata.miyagi.jp,shichikashuku.miyagi.jp,shikama.miyagi.jp,shiogama.miyagi.jp,shiroishi.miyagi.jp,tagajo.miyagi.jp,taiwa.miyagi.jp,tome.miyagi.jp,tomiya.miyagi.jp,wakuya.miyagi.jp,watari.miyagi.jp,yamamoto.miyagi.jp,zao.miyagi.jp,aya.miyazaki.jp,ebino.miyazaki.jp,gokase.miyazaki.jp,hyuga.miyazaki.jp,kadogawa.miyazaki.jp,kawaminami.miyazaki.jp,kijo.miyazaki.jp,kitagawa.miyazaki.jp,kitakata.miyazaki.jp,kitaura.miyazaki.jp,kobayashi.miyazaki.jp,kunitomi.miyazaki.jp,kushima.miyazaki.jp,mimata.miyazaki.jp,miyakonojo.miyazaki.jp,miyazaki.miyazaki.jp,morotsuka.miyazaki.jp,nichinan.miyazaki.jp,nishimera.miyazaki.jp,nobeoka.miyazaki.jp,saito.miyazaki.jp,shiiba.miyazaki.jp,shintomi.miyazaki.jp,takaharu.miyazaki.jp,takanabe.miyazaki.jp,takazaki.miyazaki.jp,tsuno.miyazaki.jp,achi.nagano.jp,agematsu.nagano.jp,anan.nagano.jp,aoki.nagano.jp,asahi.nagano.jp,azumino.nagano.jp,chikuhoku.nagano.jp,chikuma.nagano.jp,chino.nagano.jp,fujimi.nagano.jp,hakuba.nagano.jp,hara.nagano.jp,hiraya.nagano.jp,iida.nagano.jp,iijima.nagano.jp,iiyama.nagano.jp,iizuna.nagano.jp,ikeda.nagano.jp,ikusaka.nagano.jp,ina.nagano.jp,karuizawa.nagano.jp,kawakami.nagano.jp,kiso.nagano.jp,kisofukushima.nagano.jp,kitaaiki.nagano.jp,komagane.nagano.jp,komoro.nagano.jp,matsukawa.nagano.jp,matsumoto.nagano.jp,miasa.nagano.jp,minamiaiki.nagano.jp,minamimaki.nagano.jp,minamiminowa.nagano.jp,minowa.nagano.jp,miyada.nagano.jp,miyota.nagano.jp,mochizuki.nagano.jp,nagano.nagano.jp,nagawa.nagano.jp,nagiso.nagano.jp,nakagawa.nagano.jp,nakano.nagano.jp,nozawaonsen.nagano.jp,obuse.nagano.jp,ogawa.nagano.jp,okaya.nagano.jp,omachi.nagano.jp,omi.nagano.jp,ookuwa.nagano.jp,ooshika.nagano.jp,otaki.nagano.jp,otari.nagano.jp,sakae.nagano.jp,sakaki.nagano.jp,saku.nagano.jp,sakuho.nagano.jp,shimosuwa.nagano.jp,shinanomachi.nagano.jp,shiojiri.nagano.jp,suwa.nagano.jp,suzaka.nagano.jp,takagi.nagano.jp,takamori.nagano.jp,takayama.nagano.jp,tateshina.nagano.jp,tatsuno.nagano.jp,togakushi.nagano.jp,togura.nagano.jp,tomi.nagano.jp,ueda.nagano.jp,wada.nagano.jp,yamagata.nagano.jp,yamanouchi.nagano.jp,yasaka.nagano.jp,yasuoka.nagano.jp,chijiwa.nagasaki.jp,futsu.nagasaki.jp,goto.nagasaki.jp,hasami.nagasaki.jp,hirado.nagasaki.jp,iki.nagasaki.jp,isahaya.nagasaki.jp,kawatana.nagasaki.jp,kuchinotsu.nagasaki.jp,matsuura.nagasaki.jp,nagasaki.nagasaki.jp,obama.nagasaki.jp,omura.nagasaki.jp,oseto.nagasaki.jp,saikai.nagasaki.jp,sasebo.nagasaki.jp,seihi.nagasaki.jp,shimabara.nagasaki.jp,shinkamigoto.nagasaki.jp,togitsu.nagasaki.jp,tsushima.nagasaki.jp,unzen.nagasaki.jp,ando.nara.jp,gose.nara.jp,heguri.nara.jp,higashiyoshino.nara.jp,ikaruga.nara.jp,ikoma.nara.jp,kamikitayama.nara.jp,kanmaki.nara.jp,kashiba.nara.jp,kashihara.nara.jp,katsuragi.nara.jp,kawai.nara.jp,kawakami.nara.jp,kawanishi.nara.jp,koryo.nara.jp,kurotaki.nara.jp,mitsue.nara.jp,miyake.nara.jp,nara.nara.jp,nosegawa.nara.jp,oji.nara.jp,ouda.nara.jp,oyodo.nara.jp,sakurai.nara.jp,sango.nara.jp,shimoichi.nara.jp,shimokitayama.nara.jp,shinjo.nara.jp,soni.nara.jp,takatori.nara.jp,tawaramoto.nara.jp,tenkawa.nara.jp,tenri.nara.jp,uda.nara.jp,yamatokoriyama.nara.jp,yamatotakada.nara.jp,yamazoe.nara.jp,yoshino.nara.jp,aga.niigata.jp,agano.niigata.jp,gosen.niigata.jp,itoigawa.niigata.jp,izumozaki.niigata.jp,joetsu.niigata.jp,kamo.niigata.jp,kariwa.niigata.jp,kashiwazaki.niigata.jp,minamiuonuma.niigata.jp,mitsuke.niigata.jp,muika.niigata.jp,murakami.niigata.jp,myoko.niigata.jp,nagaoka.niigata.jp,niigata.niigata.jp,ojiya.niigata.jp,omi.niigata.jp,sado.niigata.jp,sanjo.niigata.jp,seiro.niigata.jp,seirou.niigata.jp,sekikawa.niigata.jp,shibata.niigata.jp,tagami.niigata.jp,tainai.niigata.jp,tochio.niigata.jp,tokamachi.niigata.jp,tsubame.niigata.jp,tsunan.niigata.jp,uonuma.niigata.jp,yahiko.niigata.jp,yoita.niigata.jp,yuzawa.niigata.jp,beppu.oita.jp,bungoono.oita.jp,bungotakada.oita.jp,hasama.oita.jp,hiji.oita.jp,himeshima.oita.jp,hita.oita.jp,kamitsue.oita.jp,kokonoe.oita.jp,kuju.oita.jp,kunisaki.oita.jp,kusu.oita.jp,oita.oita.jp,saiki.oita.jp,taketa.oita.jp,tsukumi.oita.jp,usa.oita.jp,usuki.oita.jp,yufu.oita.jp,akaiwa.okayama.jp,asakuchi.okayama.jp,bizen.okayama.jp,hayashima.okayama.jp,ibara.okayama.jp,kagamino.okayama.jp,kasaoka.okayama.jp,kibichuo.okayama.jp,kumenan.okayama.jp,kurashiki.okayama.jp,maniwa.okayama.jp,misaki.okayama.jp,nagi.okayama.jp,niimi.okayama.jp,nishiawakura.okayama.jp,okayama.okayama.jp,satosho.okayama.jp,setouchi.okayama.jp,shinjo.okayama.jp,shoo.okayama.jp,soja.okayama.jp,takahashi.okayama.jp,tamano.okayama.jp,tsuyama.okayama.jp,wake.okayama.jp,yakage.okayama.jp,aguni.okinawa.jp,ginowan.okinawa.jp,ginoza.okinawa.jp,gushikami.okinawa.jp,haebaru.okinawa.jp,higashi.okinawa.jp,hirara.okinawa.jp,iheya.okinawa.jp,ishigaki.okinawa.jp,ishikawa.okinawa.jp,itoman.okinawa.jp,izena.okinawa.jp,kadena.okinawa.jp,kin.okinawa.jp,kitadaito.okinawa.jp,kitanakagusuku.okinawa.jp,kumejima.okinawa.jp,kunigami.okinawa.jp,minamidaito.okinawa.jp,motobu.okinawa.jp,nago.okinawa.jp,naha.okinawa.jp,nakagusuku.okinawa.jp,nakijin.okinawa.jp,nanjo.okinawa.jp,nishihara.okinawa.jp,ogimi.okinawa.jp,okinawa.okinawa.jp,onna.okinawa.jp,shimoji.okinawa.jp,taketomi.okinawa.jp,tarama.okinawa.jp,tokashiki.okinawa.jp,tomigusuku.okinawa.jp,tonaki.okinawa.jp,urasoe.okinawa.jp,uruma.okinawa.jp,yaese.okinawa.jp,yomitan.okinawa.jp,yonabaru.okinawa.jp,yonaguni.okinawa.jp,zamami.okinawa.jp,abeno.osaka.jp,chihayaakasaka.osaka.jp,chuo.osaka.jp,daito.osaka.jp,fujiidera.osaka.jp,habikino.osaka.jp,hannan.osaka.jp,higashiosaka.osaka.jp,higashisumiyoshi.osaka.jp,higashiyodogawa.osaka.jp,hirakata.osaka.jp,ibaraki.osaka.jp,ikeda.osaka.jp,izumi.osaka.jp,izumiotsu.osaka.jp,izumisano.osaka.jp,kadoma.osaka.jp,kaizuka.osaka.jp,kanan.osaka.jp,kashiwara.osaka.jp,katano.osaka.jp,kawachinagano.osaka.jp,kishiwada.osaka.jp,kita.osaka.jp,kumatori.osaka.jp,matsubara.osaka.jp,minato.osaka.jp,minoh.osaka.jp,misaki.osaka.jp,moriguchi.osaka.jp,neyagawa.osaka.jp,nishi.osaka.jp,nose.osaka.jp,osakasayama.osaka.jp,sakai.osaka.jp,sayama.osaka.jp,sennan.osaka.jp,settsu.osaka.jp,shijonawate.osaka.jp,shimamoto.osaka.jp,suita.osaka.jp,tadaoka.osaka.jp,taishi.osaka.jp,tajiri.osaka.jp,takaishi.osaka.jp,takatsuki.osaka.jp,tondabayashi.osaka.jp,toyonaka.osaka.jp,toyono.osaka.jp,yao.osaka.jp,ariake.saga.jp,arita.saga.jp,fukudomi.saga.jp,genkai.saga.jp,hamatama.saga.jp,hizen.saga.jp,imari.saga.jp,kamimine.saga.jp,kanzaki.saga.jp,karatsu.saga.jp,kashima.saga.jp,kitagata.saga.jp,kitahata.saga.jp,kiyama.saga.jp,kouhoku.saga.jp,kyuragi.saga.jp,nishiarita.saga.jp,ogi.saga.jp,omachi.saga.jp,ouchi.saga.jp,saga.saga.jp,shiroishi.saga.jp,taku.saga.jp,tara.saga.jp,tosu.saga.jp,yoshinogari.saga.jp,arakawa.saitama.jp,asaka.saitama.jp,chichibu.saitama.jp,fujimi.saitama.jp,fujimino.saitama.jp,fukaya.saitama.jp,hanno.saitama.jp,hanyu.saitama.jp,hasuda.saitama.jp,hatogaya.saitama.jp,hatoyama.saitama.jp,hidaka.saitama.jp,higashichichibu.saitama.jp,higashimatsuyama.saitama.jp,honjo.saitama.jp,ina.saitama.jp,iruma.saitama.jp,iwatsuki.saitama.jp,kamiizumi.saitama.jp,kamikawa.saitama.jp,kamisato.saitama.jp,kasukabe.saitama.jp,kawagoe.saitama.jp,kawaguchi.saitama.jp,kawajima.saitama.jp,kazo.saitama.jp,kitamoto.saitama.jp,koshigaya.saitama.jp,kounosu.saitama.jp,kuki.saitama.jp,kumagaya.saitama.jp,matsubushi.saitama.jp,minano.saitama.jp,misato.saitama.jp,miyashiro.saitama.jp,miyoshi.saitama.jp,moroyama.saitama.jp,nagatoro.saitama.jp,namegawa.saitama.jp,niiza.saitama.jp,ogano.saitama.jp,ogawa.saitama.jp,ogose.saitama.jp,okegawa.saitama.jp,omiya.saitama.jp,otaki.saitama.jp,ranzan.saitama.jp,ryokami.saitama.jp,saitama.saitama.jp,sakado.saitama.jp,satte.saitama.jp,sayama.saitama.jp,shiki.saitama.jp,shiraoka.saitama.jp,soka.saitama.jp,sugito.saitama.jp,toda.saitama.jp,tokigawa.saitama.jp,tokorozawa.saitama.jp,tsurugashima.saitama.jp,urawa.saitama.jp,warabi.saitama.jp,yashio.saitama.jp,yokoze.saitama.jp,yono.saitama.jp,yorii.saitama.jp,yoshida.saitama.jp,yoshikawa.saitama.jp,yoshimi.saitama.jp,aisho.shiga.jp,gamo.shiga.jp,higashiomi.shiga.jp,hikone.shiga.jp,koka.shiga.jp,konan.shiga.jp,kosei.shiga.jp,koto.shiga.jp,kusatsu.shiga.jp,maibara.shiga.jp,moriyama.shiga.jp,nagahama.shiga.jp,nishiazai.shiga.jp,notogawa.shiga.jp,omihachiman.shiga.jp,otsu.shiga.jp,ritto.shiga.jp,ryuoh.shiga.jp,takashima.shiga.jp,takatsuki.shiga.jp,torahime.shiga.jp,toyosato.shiga.jp,yasu.shiga.jp,akagi.shimane.jp,ama.shimane.jp,gotsu.shimane.jp,hamada.shimane.jp,higashiizumo.shimane.jp,hikawa.shimane.jp,hikimi.shimane.jp,izumo.shimane.jp,kakinoki.shimane.jp,masuda.shimane.jp,matsue.shimane.jp,misato.shimane.jp,nishinoshima.shimane.jp,ohda.shimane.jp,okinoshima.shimane.jp,okuizumo.shimane.jp,shimane.shimane.jp,tamayu.shimane.jp,tsuwano.shimane.jp,unnan.shimane.jp,yakumo.shimane.jp,yasugi.shimane.jp,yatsuka.shimane.jp,arai.shizuoka.jp,atami.shizuoka.jp,fuji.shizuoka.jp,fujieda.shizuoka.jp,fujikawa.shizuoka.jp,fujinomiya.shizuoka.jp,fukuroi.shizuoka.jp,gotemba.shizuoka.jp,haibara.shizuoka.jp,hamamatsu.shizuoka.jp,higashiizu.shizuoka.jp,ito.shizuoka.jp,iwata.shizuoka.jp,izu.shizuoka.jp,izunokuni.shizuoka.jp,kakegawa.shizuoka.jp,kannami.shizuoka.jp,kawanehon.shizuoka.jp,kawazu.shizuoka.jp,kikugawa.shizuoka.jp,kosai.shizuoka.jp,makinohara.shizuoka.jp,matsuzaki.shizuoka.jp,minamiizu.shizuoka.jp,mishima.shizuoka.jp,morimachi.shizuoka.jp,nishiizu.shizuoka.jp,numazu.shizuoka.jp,omaezaki.shizuoka.jp,shimada.shizuoka.jp,shimizu.shizuoka.jp,shimoda.shizuoka.jp,shizuoka.shizuoka.jp,susono.shizuoka.jp,yaizu.shizuoka.jp,yoshida.shizuoka.jp,ashikaga.tochigi.jp,bato.tochigi.jp,haga.tochigi.jp,ichikai.tochigi.jp,iwafune.tochigi.jp,kaminokawa.tochigi.jp,kanuma.tochigi.jp,karasuyama.tochigi.jp,kuroiso.tochigi.jp,mashiko.tochigi.jp,mibu.tochigi.jp,moka.tochigi.jp,motegi.tochigi.jp,nasu.tochigi.jp,nasushiobara.tochigi.jp,nikko.tochigi.jp,nishikata.tochigi.jp,nogi.tochigi.jp,ohira.tochigi.jp,ohtawara.tochigi.jp,oyama.tochigi.jp,sakura.tochigi.jp,sano.tochigi.jp,shimotsuke.tochigi.jp,shioya.tochigi.jp,takanezawa.tochigi.jp,tochigi.tochigi.jp,tsuga.tochigi.jp,ujiie.tochigi.jp,utsunomiya.tochigi.jp,yaita.tochigi.jp,aizumi.tokushima.jp,anan.tokushima.jp,ichiba.tokushima.jp,itano.tokushima.jp,kainan.tokushima.jp,komatsushima.tokushima.jp,matsushige.tokushima.jp,mima.tokushima.jp,minami.tokushima.jp,miyoshi.tokushima.jp,mugi.tokushima.jp,nakagawa.tokushima.jp,naruto.tokushima.jp,sanagochi.tokushima.jp,shishikui.tokushima.jp,tokushima.tokushima.jp,wajiki.tokushima.jp,adachi.tokyo.jp,akiruno.tokyo.jp,akishima.tokyo.jp,aogashima.tokyo.jp,arakawa.tokyo.jp,bunkyo.tokyo.jp,chiyoda.tokyo.jp,chofu.tokyo.jp,chuo.tokyo.jp,edogawa.tokyo.jp,fuchu.tokyo.jp,fussa.tokyo.jp,hachijo.tokyo.jp,hachioji.tokyo.jp,hamura.tokyo.jp,higashikurume.tokyo.jp,higashimurayama.tokyo.jp,higashiyamato.tokyo.jp,hino.tokyo.jp,hinode.tokyo.jp,hinohara.tokyo.jp,inagi.tokyo.jp,itabashi.tokyo.jp,katsushika.tokyo.jp,kita.tokyo.jp,kiyose.tokyo.jp,kodaira.tokyo.jp,koganei.tokyo.jp,kokubunji.tokyo.jp,komae.tokyo.jp,koto.tokyo.jp,kouzushima.tokyo.jp,kunitachi.tokyo.jp,machida.tokyo.jp,meguro.tokyo.jp,minato.tokyo.jp,mitaka.tokyo.jp,mizuho.tokyo.jp,musashimurayama.tokyo.jp,musashino.tokyo.jp,nakano.tokyo.jp,nerima.tokyo.jp,ogasawara.tokyo.jp,okutama.tokyo.jp,ome.tokyo.jp,oshima.tokyo.jp,ota.tokyo.jp,setagaya.tokyo.jp,shibuya.tokyo.jp,shinagawa.tokyo.jp,shinjuku.tokyo.jp,suginami.tokyo.jp,sumida.tokyo.jp,tachikawa.tokyo.jp,taito.tokyo.jp,tama.tokyo.jp,toshima.tokyo.jp,chizu.tottori.jp,hino.tottori.jp,kawahara.tottori.jp,koge.tottori.jp,kotoura.tottori.jp,misasa.tottori.jp,nanbu.tottori.jp,nichinan.tottori.jp,sakaiminato.tottori.jp,tottori.tottori.jp,wakasa.tottori.jp,yazu.tottori.jp,yonago.tottori.jp,asahi.toyama.jp,fuchu.toyama.jp,fukumitsu.toyama.jp,funahashi.toyama.jp,himi.toyama.jp,imizu.toyama.jp,inami.toyama.jp,johana.toyama.jp,kamiichi.toyama.jp,kurobe.toyama.jp,nakaniikawa.toyama.jp,namerikawa.toyama.jp,nanto.toyama.jp,nyuzen.toyama.jp,oyabe.toyama.jp,taira.toyama.jp,takaoka.toyama.jp,tateyama.toyama.jp,toga.toyama.jp,tonami.toyama.jp,toyama.toyama.jp,unazuki.toyama.jp,uozu.toyama.jp,yamada.toyama.jp,arida.wakayama.jp,aridagawa.wakayama.jp,gobo.wakayama.jp,hashimoto.wakayama.jp,hidaka.wakayama.jp,hirogawa.wakayama.jp,inami.wakayama.jp,iwade.wakayama.jp,kainan.wakayama.jp,kamitonda.wakayama.jp,katsuragi.wakayama.jp,kimino.wakayama.jp,kinokawa.wakayama.jp,kitayama.wakayama.jp,koya.wakayama.jp,koza.wakayama.jp,kozagawa.wakayama.jp,kudoyama.wakayama.jp,kushimoto.wakayama.jp,mihama.wakayama.jp,misato.wakayama.jp,nachikatsuura.wakayama.jp,shingu.wakayama.jp,shirahama.wakayama.jp,taiji.wakayama.jp,tanabe.wakayama.jp,wakayama.wakayama.jp,yuasa.wakayama.jp,yura.wakayama.jp,asahi.yamagata.jp,funagata.yamagata.jp,higashine.yamagata.jp,iide.yamagata.jp,kahoku.yamagata.jp,kaminoyama.yamagata.jp,kaneyama.yamagata.jp,kawanishi.yamagata.jp,mamurogawa.yamagata.jp,mikawa.yamagata.jp,murayama.yamagata.jp,nagai.yamagata.jp,nakayama.yamagata.jp,nanyo.yamagata.jp,nishikawa.yamagata.jp,obanazawa.yamagata.jp,oe.yamagata.jp,oguni.yamagata.jp,ohkura.yamagata.jp,oishida.yamagata.jp,sagae.yamagata.jp,sakata.yamagata.jp,sakegawa.yamagata.jp,shinjo.yamagata.jp,shirataka.yamagata.jp,shonai.yamagata.jp,takahata.yamagata.jp,tendo.yamagata.jp,tozawa.yamagata.jp,tsuruoka.yamagata.jp,yamagata.yamagata.jp,yamanobe.yamagata.jp,yonezawa.yamagata.jp,yuza.yamagata.jp,abu.yamaguchi.jp,hagi.yamaguchi.jp,hikari.yamaguchi.jp,hofu.yamaguchi.jp,iwakuni.yamaguchi.jp,kudamatsu.yamaguchi.jp,mitou.yamaguchi.jp,nagato.yamaguchi.jp,oshima.yamaguchi.jp,shimonoseki.yamaguchi.jp,shunan.yamaguchi.jp,tabuse.yamaguchi.jp,tokuyama.yamaguchi.jp,toyota.yamaguchi.jp,ube.yamaguchi.jp,yuu.yamaguchi.jp,chuo.yamanashi.jp,doshi.yamanashi.jp,fuefuki.yamanashi.jp,fujikawa.yamanashi.jp,fujikawaguchiko.yamanashi.jp,fujiyoshida.yamanashi.jp,hayakawa.yamanashi.jp,hokuto.yamanashi.jp,ichikawamisato.yamanashi.jp,kai.yamanashi.jp,kofu.yamanashi.jp,koshu.yamanashi.jp,kosuge.yamanashi.jp,minami-alps.yamanashi.jp,minobu.yamanashi.jp,nakamichi.yamanashi.jp,nanbu.yamanashi.jp,narusawa.yamanashi.jp,nirasaki.yamanashi.jp,nishikatsura.yamanashi.jp,oshino.yamanashi.jp,otsuki.yamanashi.jp,showa.yamanashi.jp,tabayama.yamanashi.jp,tsuru.yamanashi.jp,uenohara.yamanashi.jp,yamanakako.yamanashi.jp,yamanashi.yamanashi.jp,ke,ac.ke,co.ke,go.ke,info.ke,me.ke,mobi.ke,ne.ke,or.ke,sc.ke,kg,com.kg,edu.kg,gov.kg,mil.kg,net.kg,org.kg,kh,com.kh,edu.kh,gov.kh,net.kh,org.kh,ki,biz.ki,com.ki,edu.ki,gov.ki,info.ki,net.ki,org.ki,km,ass.km,com.km,edu.km,gov.km,mil.km,nom.km,org.km,prd.km,tm.km,asso.km,coop.km,gouv.km,medecin.km,notaires.km,pharmaciens.km,presse.km,veterinaire.km,kn,edu.kn,gov.kn,net.kn,org.kn,kp,com.kp,edu.kp,gov.kp,org.kp,rep.kp,tra.kp,kr,ac.kr,ai.kr,co.kr,es.kr,go.kr,hs.kr,io.kr,it.kr,kg.kr,me.kr,mil.kr,ms.kr,ne.kr,or.kr,pe.kr,re.kr,sc.kr,busan.kr,chungbuk.kr,chungnam.kr,daegu.kr,daejeon.kr,gangwon.kr,gwangju.kr,gyeongbuk.kr,gyeonggi.kr,gyeongnam.kr,incheon.kr,jeju.kr,jeonbuk.kr,jeonnam.kr,seoul.kr,ulsan.kr,kw,com.kw,edu.kw,emb.kw,gov.kw,ind.kw,net.kw,org.kw,ky,com.ky,edu.ky,net.ky,org.ky,kz,com.kz,edu.kz,gov.kz,mil.kz,net.kz,org.kz,la,com.la,edu.la,gov.la,info.la,int.la,net.la,org.la,per.la,lb,com.lb,edu.lb,gov.lb,net.lb,org.lb,lc,co.lc,com.lc,edu.lc,gov.lc,net.lc,org.lc,li,lk,ac.lk,assn.lk,com.lk,edu.lk,gov.lk,grp.lk,hotel.lk,int.lk,ltd.lk,net.lk,ngo.lk,org.lk,sch.lk,soc.lk,web.lk,lr,com.lr,edu.lr,gov.lr,net.lr,org.lr,ls,ac.ls,biz.ls,co.ls,edu.ls,gov.ls,info.ls,net.ls,org.ls,sc.ls,lt,gov.lt,lu,lv,asn.lv,com.lv,conf.lv,edu.lv,gov.lv,id.lv,mil.lv,net.lv,org.lv,ly,com.ly,edu.ly,gov.ly,id.ly,med.ly,net.ly,org.ly,plc.ly,sch.ly,ma,ac.ma,co.ma,gov.ma,net.ma,org.ma,press.ma,mc,asso.mc,tm.mc,md,me,ac.me,co.me,edu.me,gov.me,its.me,net.me,org.me,priv.me,mg,co.mg,com.mg,edu.mg,gov.mg,mil.mg,nom.mg,org.mg,prd.mg,mh,mil,mk,com.mk,edu.mk,gov.mk,inf.mk,name.mk,net.mk,org.mk,ml,ac.ml,art.ml,asso.ml,com.ml,edu.ml,gouv.ml,gov.ml,info.ml,inst.ml,net.ml,org.ml,pr.ml,presse.ml,*.mm,mn,edu.mn,gov.mn,org.mn,mo,com.mo,edu.mo,gov.mo,net.mo,org.mo,mobi,mp,mq,mr,gov.mr,ms,com.ms,edu.ms,gov.ms,net.ms,org.ms,mt,com.mt,edu.mt,net.mt,org.mt,mu,ac.mu,co.mu,com.mu,gov.mu,net.mu,or.mu,org.mu,museum,mv,aero.mv,biz.mv,com.mv,coop.mv,edu.mv,gov.mv,info.mv,int.mv,mil.mv,museum.mv,name.mv,net.mv,org.mv,pro.mv,mw,ac.mw,biz.mw,co.mw,com.mw,coop.mw,edu.mw,gov.mw,int.mw,net.mw,org.mw,mx,com.mx,edu.mx,gob.mx,net.mx,org.mx,my,biz.my,com.my,edu.my,gov.my,mil.my,name.my,net.my,org.my,mz,ac.mz,adv.mz,co.mz,edu.mz,gov.mz,mil.mz,net.mz,org.mz,na,alt.na,co.na,com.na,gov.na,net.na,org.na,name,nc,asso.nc,nom.nc,ne,net,nf,arts.nf,com.nf,firm.nf,info.nf,net.nf,other.nf,per.nf,rec.nf,store.nf,web.nf,ng,com.ng,edu.ng,gov.ng,i.ng,mil.ng,mobi.ng,name.ng,net.ng,org.ng,sch.ng,ni,ac.ni,biz.ni,co.ni,com.ni,edu.ni,gob.ni,in.ni,info.ni,int.ni,mil.ni,net.ni,nom.ni,org.ni,web.ni,nl,no,fhs.no,folkebibl.no,fylkesbibl.no,gielda.no,herad.no,idrett.no,kommune.no,museum.no,priv.no,suohkan.no,tjielte.no,uenorge.no,vgs.no,dep.no,mil.no,stat.no,aa.no,ah.no,bu.no,fm.no,hl.no,hm.no,jan-mayen.no,mr.no,nl.no,nt.no,of.no,ol.no,oslo.no,rl.no,sf.no,st.no,svalbard.no,tm.no,tr.no,va.no,vf.no,gs.aa.no,gs.ah.no,gs.bu.no,gs.fm.no,gs.hl.no,gs.hm.no,gs.jan-mayen.no,gs.mr.no,gs.nl.no,gs.nt.no,gs.of.no,gs.ol.no,gs.oslo.no,gs.rl.no,gs.sf.no,gs.st.no,gs.svalbard.no,gs.tm.no,gs.tr.no,gs.va.no,gs.vf.no,akrehamn.no,algard.no,arna.no,bronnoysund.no,brumunddal.no,bryne.no,drobak.no,egersund.no,fetsund.no,floro.no,fredrikstad.no,hokksund.no,honefoss.no,jessheim.no,jorpeland.no,kirkenes.no,kopervik.no,krokstadelva.no,langevag.no,leirvik.no,mjondalen.no,mo-i-rana.no,mosjoen.no,nesoddtangen.no,orkanger.no,osoyro.no,raholt.no,sandnessjoen.no,skedsmokorset.no,slattum.no,spjelkavik.no,stathelle.no,stavern.no,stjordalshalsen.no,tananger.no,tranby.no,vossevangen.no,aarborte.no,aejrie.no,afjord.no,agdenes.no,nes.akershus.no,aknoluokta.no,al.no,alaheadju.no,alesund.no,alstahaug.no,alta.no,alvdal.no,amli.no,amot.no,andasuolo.no,andebu.no,andoy.no,ardal.no,aremark.no,arendal.no,aseral.no,asker.no,askim.no,askoy.no,askvoll.no,asnes.no,audnedal.no,aukra.no,aure.no,aurland.no,aurskog-holand.no,austevoll.no,austrheim.no,averoy.no,badaddja.no,bahcavuotna.no,bahccavuotna.no,baidar.no,bajddar.no,balat.no,balestrand.no,ballangen.no,balsfjord.no,bamble.no,bardu.no,barum.no,batsfjord.no,bearalvahki.no,beardu.no,beiarn.no,berg.no,bergen.no,berlevag.no,bievat.no,bindal.no,birkenes.no,bjerkreim.no,bjugn.no,bodo.no,bokn.no,bomlo.no,bremanger.no,bronnoy.no,budejju.no,nes.buskerud.no,bygland.no,bykle.no,cahcesuolo.no,davvenjarga.no,davvesiida.no,deatnu.no,dielddanuorri.no,divtasvuodna.no,divttasvuotna.no,donna.no,dovre.no,drammen.no,drangedal.no,dyroy.no,eid.no,eidfjord.no,eidsberg.no,eidskog.no,eidsvoll.no,eigersund.no,elverum.no,enebakk.no,engerdal.no,etne.no,etnedal.no,evenassi.no,evenes.no,evje-og-hornnes.no,farsund.no,fauske.no,fedje.no,fet.no,finnoy.no,fitjar.no,fjaler.no,fjell.no,fla.no,flakstad.no,flatanger.no,flekkefjord.no,flesberg.no,flora.no,folldal.no,forde.no,forsand.no,fosnes.no,frana.no,frogn.no,froland.no,frosta.no,froya.no,fuoisku.no,fuossko.no,fusa.no,fyresdal.no,gaivuotna.no,galsa.no,gamvik.no,gangaviika.no,gaular.no,gausdal.no,giehtavuoatna.no,gildeskal.no,giske.no,gjemnes.no,gjerdrum.no,gjerstad.no,gjesdal.no,gjovik.no,gloppen.no,gol.no,gran.no,grane.no,granvin.no,gratangen.no,grimstad.no,grong.no,grue.no,gulen.no,guovdageaidnu.no,ha.no,habmer.no,hadsel.no,hagebostad.no,halden.no,halsa.no,hamar.no,hamaroy.no,hammarfeasta.no,hammerfest.no,hapmir.no,haram.no,hareid.no,harstad.no,hasvik.no,hattfjelldal.no,haugesund.no,os.hedmark.no,valer.hedmark.no,hemne.no,hemnes.no,hemsedal.no,hitra.no,hjartdal.no,hjelmeland.no,hobol.no,hof.no,hol.no,hole.no,holmestrand.no,holtalen.no,os.hordaland.no,hornindal.no,horten.no,hoyanger.no,hoylandet.no,hurdal.no,hurum.no,hvaler.no,hyllestad.no,ibestad.no,inderoy.no,iveland.no,ivgu.no,jevnaker.no,jolster.no,jondal.no,kafjord.no,karasjohka.no,karasjok.no,karlsoy.no,karmoy.no,kautokeino.no,klabu.no,klepp.no,kongsberg.no,kongsvinger.no,kraanghke.no,kragero.no,kristiansand.no,kristiansund.no,krodsherad.no,kvafjord.no,kvalsund.no,kvam.no,kvanangen.no,kvinesdal.no,kvinnherad.no,kviteseid.no,kvitsoy.no,laakesvuemie.no,lahppi.no,lardal.no,larvik.no,lavagis.no,lavangen.no,leangaviika.no,lebesby.no,leikanger.no,leirfjord.no,leka.no,leksvik.no,lenvik.no,lerdal.no,lesja.no,levanger.no,lier.no,lierne.no,lillehammer.no,lillesand.no,lindas.no,lindesnes.no,loabat.no,lodingen.no,lom.no,loppa.no,lorenskog.no,loten.no,lund.no,lunner.no,luroy.no,luster.no,lyngdal.no,lyngen.no,malatvuopmi.no,malselv.no,malvik.no,mandal.no,marker.no,marnardal.no,masfjorden.no,masoy.no,matta-varjjat.no,meland.no,meldal.no,melhus.no,meloy.no,meraker.no,midsund.no,midtre-gauldal.no,moareke.no,modalen.no,modum.no,molde.no,heroy.more-og-romsdal.no,sande.more-og-romsdal.no,moskenes.no,moss.no,muosat.no,naamesjevuemie.no,namdalseid.no,namsos.no,namsskogan.no,nannestad.no,naroy.no,narviika.no,narvik.no,naustdal.no,navuotna.no,nedre-eiker.no,nesna.no,nesodden.no,nesseby.no,nesset.no,nissedal.no,nittedal.no,nord-aurdal.no,nord-fron.no,nord-odal.no,norddal.no,nordkapp.no,bo.nordland.no,heroy.nordland.no,nordre-land.no,nordreisa.no,nore-og-uvdal.no,notodden.no,notteroy.no,odda.no,oksnes.no,omasvuotna.no,oppdal.no,oppegard.no,orkdal.no,orland.no,orskog.no,orsta.no,osen.no,osteroy.no,valer.ostfold.no,ostre-toten.no,overhalla.no,ovre-eiker.no,oyer.no,oygarden.no,oystre-slidre.no,porsanger.no,porsangu.no,porsgrunn.no,rade.no,radoy.no,rahkkeravju.no,raisa.no,rakkestad.no,ralingen.no,rana.no,randaberg.no,rauma.no,re.no,rendalen.no,rennebu.no,rennesoy.no,rindal.no,ringebu.no,ringerike.no,ringsaker.no,risor.no,rissa.no,roan.no,rodoy.no,rollag.no,romsa.no,romskog.no,roros.no,rost.no,royken.no,royrvik.no,ruovat.no,rygge.no,salangen.no,salat.no,saltdal.no,samnanger.no,sandefjord.no,sandnes.no,sandoy.no,sarpsborg.no,sauda.no,sauherad.no,sel.no,selbu.no,selje.no,seljord.no,siellak.no,sigdal.no,siljan.no,sirdal.no,skanit.no,skanland.no,skaun.no,skedsmo.no,ski.no,skien.no,skierva.no,skiptvet.no,skjak.no,skjervoy.no,skodje.no,smola.no,snaase.no,snasa.no,snillfjord.no,snoasa.no,sogndal.no,sogne.no,sokndal.no,sola.no,solund.no,somna.no,sondre-land.no,songdalen.no,sor-aurdal.no,sor-fron.no,sor-odal.no,sor-varanger.no,sorfold.no,sorreisa.no,sortland.no,sorum.no,spydeberg.no,stange.no,stavanger.no,steigen.no,steinkjer.no,stjordal.no,stokke.no,stor-elvdal.no,stord.no,stordal.no,storfjord.no,strand.no,stranda.no,stryn.no,sula.no,suldal.no,sund.no,sunndal.no,surnadal.no,sveio.no,svelvik.no,sykkylven.no,tana.no,bo.telemark.no,time.no,tingvoll.no,tinn.no,tjeldsund.no,tjome.no,tokke.no,tolga.no,tonsberg.no,torsken.no,trana.no,tranoy.no,troandin.no,trogstad.no,tromsa.no,tromso.no,trondheim.no,trysil.no,tvedestrand.no,tydal.no,tynset.no,tysfjord.no,tysnes.no,tysvar.no,ullensaker.no,ullensvang.no,ulstein.no,ulvik.no,unjarga.no,utsira.no,vaapste.no,vadso.no,vaga.no,vagan.no,vagsoy.no,vaksdal.no,valle.no,vang.no,vanylven.no,vardo.no,varggat.no,varoy.no,vefsn.no,vega.no,vegarshei.no,vennesla.no,verdal.no,verran.no,vestby.no,sande.vestfold.no,vestnes.no,vestre-slidre.no,vestre-toten.no,vestvagoy.no,vevelstad.no,vik.no,vikna.no,vindafjord.no,voagat.no,volda.no,voss.no,*.np,nr,biz.nr,com.nr,edu.nr,gov.nr,info.nr,net.nr,org.nr,nu,nz,ac.nz,co.nz,cri.nz,geek.nz,gen.nz,govt.nz,health.nz,iwi.nz,kiwi.nz,maori.nz,mil.nz,net.nz,org.nz,parliament.nz,school.nz,om,co.om,com.om,edu.om,gov.om,med.om,museum.om,net.om,org.om,pro.om,onion,org,pa,abo.pa,ac.pa,com.pa,edu.pa,gob.pa,ing.pa,med.pa,net.pa,nom.pa,org.pa,sld.pa,pe,com.pe,edu.pe,gob.pe,mil.pe,net.pe,nom.pe,org.pe,pf,com.pf,edu.pf,org.pf,*.pg,ph,com.ph,edu.ph,gov.ph,i.ph,mil.ph,net.ph,ngo.ph,org.ph,pk,ac.pk,biz.pk,com.pk,edu.pk,fam.pk,gkp.pk,gob.pk,gog.pk,gok.pk,gop.pk,gos.pk,gov.pk,net.pk,org.pk,web.pk,pl,com.pl,net.pl,org.pl,agro.pl,aid.pl,atm.pl,auto.pl,biz.pl,edu.pl,gmina.pl,gsm.pl,info.pl,mail.pl,media.pl,miasta.pl,mil.pl,nieruchomosci.pl,nom.pl,pc.pl,powiat.pl,priv.pl,realestate.pl,rel.pl,sex.pl,shop.pl,sklep.pl,sos.pl,szkola.pl,targi.pl,tm.pl,tourism.pl,travel.pl,turystyka.pl,gov.pl,ap.gov.pl,griw.gov.pl,ic.gov.pl,is.gov.pl,kmpsp.gov.pl,konsulat.gov.pl,kppsp.gov.pl,kwp.gov.pl,kwpsp.gov.pl,mup.gov.pl,mw.gov.pl,oia.gov.pl,oirm.gov.pl,oke.gov.pl,oow.gov.pl,oschr.gov.pl,oum.gov.pl,pa.gov.pl,pinb.gov.pl,piw.gov.pl,po.gov.pl,pr.gov.pl,psp.gov.pl,psse.gov.pl,pup.gov.pl,rzgw.gov.pl,sa.gov.pl,sdn.gov.pl,sko.gov.pl,so.gov.pl,sr.gov.pl,starostwo.gov.pl,ug.gov.pl,ugim.gov.pl,um.gov.pl,umig.gov.pl,upow.gov.pl,uppo.gov.pl,us.gov.pl,uw.gov.pl,uzs.gov.pl,wif.gov.pl,wiih.gov.pl,winb.gov.pl,wios.gov.pl,witd.gov.pl,wiw.gov.pl,wkz.gov.pl,wsa.gov.pl,wskr.gov.pl,wsse.gov.pl,wuoz.gov.pl,wzmiuw.gov.pl,zp.gov.pl,zpisdn.gov.pl,augustow.pl,babia-gora.pl,bedzin.pl,beskidy.pl,bialowieza.pl,bialystok.pl,bielawa.pl,bieszczady.pl,boleslawiec.pl,bydgoszcz.pl,bytom.pl,cieszyn.pl,czeladz.pl,czest.pl,dlugoleka.pl,elblag.pl,elk.pl,glogow.pl,gniezno.pl,gorlice.pl,grajewo.pl,ilawa.pl,jaworzno.pl,jelenia-gora.pl,jgora.pl,kalisz.pl,karpacz.pl,kartuzy.pl,kaszuby.pl,katowice.pl,kazimierz-dolny.pl,kepno.pl,ketrzyn.pl,klodzko.pl,kobierzyce.pl,kolobrzeg.pl,konin.pl,konskowola.pl,kutno.pl,lapy.pl,lebork.pl,legnica.pl,lezajsk.pl,limanowa.pl,lomza.pl,lowicz.pl,lubin.pl,lukow.pl,malbork.pl,malopolska.pl,mazowsze.pl,mazury.pl,mielec.pl,mielno.pl,mragowo.pl,naklo.pl,nowaruda.pl,nysa.pl,olawa.pl,olecko.pl,olkusz.pl,olsztyn.pl,opoczno.pl,opole.pl,ostroda.pl,ostroleka.pl,ostrowiec.pl,ostrowwlkp.pl,pila.pl,pisz.pl,podhale.pl,podlasie.pl,polkowice.pl,pomorskie.pl,pomorze.pl,prochowice.pl,pruszkow.pl,przeworsk.pl,pulawy.pl,radom.pl,rawa-maz.pl,rybnik.pl,rzeszow.pl,sanok.pl,sejny.pl,skoczow.pl,slask.pl,slupsk.pl,sosnowiec.pl,stalowa-wola.pl,starachowice.pl,stargard.pl,suwalki.pl,swidnica.pl,swiebodzin.pl,swinoujscie.pl,szczecin.pl,szczytno.pl,tarnobrzeg.pl,tgory.pl,turek.pl,tychy.pl,ustka.pl,walbrzych.pl,warmia.pl,warszawa.pl,waw.pl,wegrow.pl,wielun.pl,wlocl.pl,wloclawek.pl,wodzislaw.pl,wolomin.pl,wroclaw.pl,zachpomor.pl,zagan.pl,zarow.pl,zgora.pl,zgorzelec.pl,pm,pn,co.pn,edu.pn,gov.pn,net.pn,org.pn,post,pr,ac.pr,biz.pr,com.pr,edu.pr,est.pr,gov.pr,info.pr,isla.pr,name.pr,net.pr,org.pr,pro.pr,prof.pr,pro,aaa.pro,aca.pro,acct.pro,avocat.pro,bar.pro,cpa.pro,eng.pro,jur.pro,law.pro,med.pro,recht.pro,ps,com.ps,edu.ps,gov.ps,net.ps,org.ps,plo.ps,sec.ps,pt,com.pt,edu.pt,gov.pt,int.pt,net.pt,nome.pt,org.pt,publ.pt,pw,gov.pw,py,com.py,coop.py,edu.py,gov.py,mil.py,net.py,org.py,qa,com.qa,edu.qa,gov.qa,mil.qa,name.qa,net.qa,org.qa,sch.qa,re,asso.re,com.re,ro,arts.ro,com.ro,firm.ro,info.ro,nom.ro,nt.ro,org.ro,rec.ro,store.ro,tm.ro,www.ro,rs,ac.rs,co.rs,edu.rs,gov.rs,in.rs,org.rs,ru,rw,ac.rw,co.rw,coop.rw,gov.rw,mil.rw,net.rw,org.rw,sa,com.sa,edu.sa,gov.sa,med.sa,net.sa,org.sa,pub.sa,sch.sa,sb,com.sb,edu.sb,gov.sb,net.sb,org.sb,sc,com.sc,edu.sc,gov.sc,net.sc,org.sc,sd,com.sd,edu.sd,gov.sd,info.sd,med.sd,net.sd,org.sd,tv.sd,se,a.se,ac.se,b.se,bd.se,brand.se,c.se,d.se,e.se,f.se,fh.se,fhsk.se,fhv.se,g.se,h.se,i.se,k.se,komforb.se,kommunalforbund.se,komvux.se,l.se,lanbib.se,m.se,n.se,naturbruksgymn.se,o.se,org.se,p.se,parti.se,pp.se,press.se,r.se,s.se,t.se,tm.se,u.se,w.se,x.se,y.se,z.se,sg,com.sg,edu.sg,gov.sg,net.sg,org.sg,sh,com.sh,gov.sh,mil.sh,net.sh,org.sh,si,sj,sk,org.sk,sl,com.sl,edu.sl,gov.sl,net.sl,org.sl,sm,sn,art.sn,com.sn,edu.sn,gouv.sn,org.sn,univ.sn,so,com.so,edu.so,gov.so,me.so,net.so,org.so,sr,ss,biz.ss,co.ss,com.ss,edu.ss,gov.ss,me.ss,net.ss,org.ss,sch.ss,st,co.st,com.st,consulado.st,edu.st,embaixada.st,mil.st,net.st,org.st,principe.st,saotome.st,store.st,su,sv,com.sv,edu.sv,gob.sv,org.sv,red.sv,sx,gov.sx,sy,com.sy,edu.sy,gov.sy,mil.sy,net.sy,org.sy,sz,ac.sz,co.sz,org.sz,tc,td,tel,tf,tg,th,ac.th,co.th,go.th,in.th,mi.th,net.th,or.th,tj,biz.tj,co.tj,com.tj,edu.tj,go.tj,gov.tj,int.tj,mil.tj,name.tj,net.tj,nic.tj,org.tj,test.tj,web.tj,tk,tl,gov.tl,tm,co.tm,com.tm,edu.tm,gov.tm,mil.tm,net.tm,nom.tm,org.tm,tn,com.tn,ens.tn,fin.tn,gov.tn,ind.tn,info.tn,intl.tn,mincom.tn,nat.tn,net.tn,org.tn,perso.tn,tourism.tn,to,com.to,edu.to,gov.to,mil.to,net.to,org.to,tr,av.tr,bbs.tr,bel.tr,biz.tr,com.tr,dr.tr,edu.tr,gen.tr,gov.tr,info.tr,k12.tr,kep.tr,mil.tr,name.tr,net.tr,org.tr,pol.tr,tel.tr,tsk.tr,tv.tr,web.tr,nc.tr,gov.nc.tr,tt,biz.tt,co.tt,com.tt,edu.tt,gov.tt,info.tt,mil.tt,name.tt,net.tt,org.tt,pro.tt,tv,tw,club.tw,com.tw,ebiz.tw,edu.tw,game.tw,gov.tw,idv.tw,mil.tw,net.tw,org.tw,tz,ac.tz,co.tz,go.tz,hotel.tz,info.tz,me.tz,mil.tz,mobi.tz,ne.tz,or.tz,sc.tz,tv.tz,ua,com.ua,edu.ua,gov.ua,in.ua,net.ua,org.ua,cherkassy.ua,cherkasy.ua,chernigov.ua,chernihiv.ua,chernivtsi.ua,chernovtsy.ua,ck.ua,cn.ua,cr.ua,crimea.ua,cv.ua,dn.ua,dnepropetrovsk.ua,dnipropetrovsk.ua,donetsk.ua,dp.ua,if.ua,ivano-frankivsk.ua,kh.ua,kharkiv.ua,kharkov.ua,kherson.ua,khmelnitskiy.ua,khmelnytskyi.ua,kiev.ua,kirovograd.ua,km.ua,kr.ua,kropyvnytskyi.ua,krym.ua,ks.ua,kv.ua,kyiv.ua,lg.ua,lt.ua,lugansk.ua,luhansk.ua,lutsk.ua,lv.ua,lviv.ua,mk.ua,mykolaiv.ua,nikolaev.ua,od.ua,odesa.ua,odessa.ua,pl.ua,poltava.ua,rivne.ua,rovno.ua,rv.ua,sb.ua,sebastopol.ua,sevastopol.ua,sm.ua,sumy.ua,te.ua,ternopil.ua,uz.ua,uzhgorod.ua,uzhhorod.ua,vinnica.ua,vinnytsia.ua,vn.ua,volyn.ua,yalta.ua,zakarpattia.ua,zaporizhzhe.ua,zaporizhzhia.ua,zhitomir.ua,zhytomyr.ua,zp.ua,zt.ua,ug,ac.ug,co.ug,com.ug,edu.ug,go.ug,gov.ug,mil.ug,ne.ug,or.ug,org.ug,sc.ug,us.ug,uk,ac.uk,co.uk,gov.uk,ltd.uk,me.uk,net.uk,nhs.uk,org.uk,plc.uk,police.uk,*.sch.uk,us,dni.us,isa.us,nsn.us,ak.us,al.us,ar.us,as.us,az.us,ca.us,co.us,ct.us,dc.us,de.us,fl.us,ga.us,gu.us,hi.us,ia.us,id.us,il.us,in.us,ks.us,ky.us,la.us,ma.us,md.us,me.us,mi.us,mn.us,mo.us,ms.us,mt.us,nc.us,nd.us,ne.us,nh.us,nj.us,nm.us,nv.us,ny.us,oh.us,ok.us,or.us,pa.us,pr.us,ri.us,sc.us,sd.us,tn.us,tx.us,ut.us,va.us,vi.us,vt.us,wa.us,wi.us,wv.us,wy.us,k12.ak.us,k12.al.us,k12.ar.us,k12.as.us,k12.az.us,k12.ca.us,k12.co.us,k12.ct.us,k12.dc.us,k12.fl.us,k12.ga.us,k12.gu.us,k12.ia.us,k12.id.us,k12.il.us,k12.in.us,k12.ks.us,k12.ky.us,k12.la.us,k12.ma.us,k12.md.us,k12.me.us,k12.mi.us,k12.mn.us,k12.mo.us,k12.ms.us,k12.mt.us,k12.nc.us,k12.ne.us,k12.nh.us,k12.nj.us,k12.nm.us,k12.nv.us,k12.ny.us,k12.oh.us,k12.ok.us,k12.or.us,k12.pa.us,k12.pr.us,k12.sc.us,k12.tn.us,k12.tx.us,k12.ut.us,k12.va.us,k12.vi.us,k12.vt.us,k12.wa.us,k12.wi.us,cc.ak.us,lib.ak.us,cc.al.us,lib.al.us,cc.ar.us,lib.ar.us,cc.as.us,lib.as.us,cc.az.us,lib.az.us,cc.ca.us,lib.ca.us,cc.co.us,lib.co.us,cc.ct.us,lib.ct.us,cc.dc.us,lib.dc.us,cc.de.us,cc.fl.us,lib.fl.us,cc.ga.us,lib.ga.us,cc.gu.us,lib.gu.us,cc.hi.us,lib.hi.us,cc.ia.us,lib.ia.us,cc.id.us,lib.id.us,cc.il.us,lib.il.us,cc.in.us,lib.in.us,cc.ks.us,lib.ks.us,cc.ky.us,lib.ky.us,cc.la.us,lib.la.us,cc.ma.us,lib.ma.us,cc.md.us,lib.md.us,cc.me.us,lib.me.us,cc.mi.us,lib.mi.us,cc.mn.us,lib.mn.us,cc.mo.us,lib.mo.us,cc.ms.us,cc.mt.us,lib.mt.us,cc.nc.us,lib.nc.us,cc.ne.us,lib.ne.us,cc.nh.us,lib.nh.us,cc.nj.us,lib.nj.us,cc.nm.us,lib.nm.us,cc.nv.us,lib.nv.us,cc.ny.us,lib.ny.us,cc.oh.us,lib.oh.us,cc.ok.us,lib.ok.us,cc.or.us,lib.or.us,cc.pa.us,lib.pa.us,cc.pr.us,lib.pr.us,cc.ri.us,lib.ri.us,cc.sc.us,lib.sc.us,cc.sd.us,lib.sd.us,cc.tn.us,lib.tn.us,cc.tx.us,lib.tx.us,cc.ut.us,lib.ut.us,cc.va.us,lib.va.us,cc.vi.us,lib.vi.us,cc.vt.us,lib.vt.us,cc.wa.us,lib.wa.us,cc.wi.us,lib.wi.us,cc.wv.us,cc.wy.us,k12.wy.us,lib.wy.us,chtr.k12.ma.us,paroch.k12.ma.us,pvt.k12.ma.us,ann-arbor.mi.us,cog.mi.us,dst.mi.us,eaton.mi.us,gen.mi.us,mus.mi.us,tec.mi.us,washtenaw.mi.us,uy,com.uy,edu.uy,gub.uy,mil.uy,net.uy,org.uy,uz,co.uz,com.uz,net.uz,org.uz,va,vc,com.vc,edu.vc,gov.vc,mil.vc,net.vc,org.vc,ve,arts.ve,bib.ve,co.ve,com.ve,e12.ve,edu.ve,emprende.ve,firm.ve,gob.ve,gov.ve,ia.ve,info.ve,int.ve,mil.ve,net.ve,nom.ve,org.ve,rar.ve,rec.ve,store.ve,tec.ve,web.ve,vg,edu.vg,vi,co.vi,com.vi,k12.vi,net.vi,org.vi,vn,ac.vn,ad.vn,ai.vn,ap.vn,biz.vn,com.vn,edu.vn,gov.vn,health.vn,id.vn,info.vn,int.vn,io.vn,name.vn,net.vn,on.vn,org.vn,pro.vn,angiang.vn,bacgiang.vn,backan.vn,baclieu.vn,bacninh.vn,baria-vungtau.vn,bentre.vn,binhdinh.vn,binhduong.vn,binhphuoc.vn,binhthuan.vn,camau.vn,cantho.vn,caobang.vn,daklak.vn,daknong.vn,danang.vn,dienbien.vn,dongnai.vn,dongthap.vn,gialai.vn,hagiang.vn,haiduong.vn,haiphong.vn,hanam.vn,hanoi.vn,hatinh.vn,haugiang.vn,hoabinh.vn,hue.vn,hungyen.vn,khanhhoa.vn,kiengiang.vn,kontum.vn,laichau.vn,lamdong.vn,langson.vn,laocai.vn,longan.vn,namdinh.vn,nghean.vn,ninhbinh.vn,ninhthuan.vn,phutho.vn,phuyen.vn,quangbinh.vn,quangnam.vn,quangngai.vn,quangninh.vn,quangtri.vn,soctrang.vn,sonla.vn,tayninh.vn,thaibinh.vn,thainguyen.vn,thanhhoa.vn,thanhphohochiminh.vn,thuathienhue.vn,tiengiang.vn,travinh.vn,tuyenquang.vn,vinhlong.vn,vinhphuc.vn,yenbai.vn,vu,com.vu,edu.vu,net.vu,org.vu,wf,ws,com.ws,edu.ws,gov.ws,net.ws,org.ws,yt,xxx,ye,com.ye,edu.ye,gov.ye,mil.ye,net.ye,org.ye,ac.za,agric.za,alt.za,co.za,edu.za,gov.za,grondar.za,law.za,mil.za,net.za,ngo.za,nic.za,nis.za,nom.za,org.za,school.za,tm.za,web.za,zm,ac.zm,biz.zm,co.zm,com.zm,edu.zm,gov.zm,info.zm,mil.zm,net.zm,org.zm,sch.zm,zw,ac.zw,co.zw,gov.zw,mil.zw,org.zw,aaa,aarp,abb,abbott,abbvie,abc,able,abogado,abudhabi,academy,accenture,accountant,accountants,aco,actor,ads,adult,aeg,aetna,afl,africa,agakhan,agency,aig,airbus,airforce,airtel,akdn,alibaba,alipay,allfinanz,allstate,ally,alsace,alstom,amazon,americanexpress,americanfamily,amex,amfam,amica,amsterdam,analytics,android,anquan,anz,aol,apartments,app,apple,aquarelle,arab,aramco,archi,army,art,arte,asda,associates,athleta,attorney,auction,audi,audible,audio,auspost,author,auto,autos,aws,axa,azure,baby,baidu,banamex,band,bank,bar,barcelona,barclaycard,barclays,barefoot,bargains,baseball,basketball,bauhaus,bayern,bbc,bbt,bbva,bcg,bcn,beats,beauty,beer,berlin,best,bestbuy,bet,bharti,bible,bid,bike,bing,bingo,bio,black,blackfriday,blockbuster,blog,bloomberg,blue,bms,bmw,bnpparibas,boats,boehringer,bofa,bom,bond,boo,book,booking,bosch,bostik,boston,bot,boutique,box,bradesco,bridgestone,broadway,broker,brother,brussels,build,builders,business,buy,buzz,bzh,cab,cafe,cal,call,calvinklein,cam,camera,camp,canon,capetown,capital,capitalone,car,caravan,cards,care,career,careers,cars,casa,case,cash,casino,catering,catholic,cba,cbn,cbre,center,ceo,cern,cfa,cfd,chanel,channel,charity,chase,chat,cheap,chintai,christmas,chrome,church,cipriani,circle,cisco,citadel,citi,citic,city,claims,cleaning,click,clinic,clinique,clothing,cloud,club,clubmed,coach,codes,coffee,college,cologne,commbank,community,company,compare,computer,comsec,condos,construction,consulting,contact,contractors,cooking,cool,corsica,country,coupon,coupons,courses,cpa,credit,creditcard,creditunion,cricket,crown,crs,cruise,cruises,cuisinella,cymru,cyou,dad,dance,data,date,dating,datsun,day,dclk,dds,deal,dealer,deals,degree,delivery,dell,deloitte,delta,democrat,dental,dentist,desi,design,dev,dhl,diamonds,diet,digital,direct,directory,discount,discover,dish,diy,dnp,docs,doctor,dog,domains,dot,download,drive,dtv,dubai,dupont,durban,dvag,dvr,earth,eat,eco,edeka,education,email,emerck,energy,engineer,engineering,enterprises,epson,equipment,ericsson,erni,esq,estate,eurovision,eus,events,exchange,expert,exposed,express,extraspace,fage,fail,fairwinds,faith,family,fan,fans,farm,farmers,fashion,fast,fedex,feedback,ferrari,ferrero,fidelity,fido,film,final,finance,financial,fire,firestone,firmdale,fish,fishing,fit,fitness,flickr,flights,flir,florist,flowers,fly,foo,food,football,ford,forex,forsale,forum,foundation,fox,free,fresenius,frl,frogans,frontier,ftr,fujitsu,fun,fund,furniture,futbol,fyi,gal,gallery,gallo,gallup,game,games,gap,garden,gay,gbiz,gdn,gea,gent,genting,george,ggee,gift,gifts,gives,giving,glass,gle,global,globo,gmail,gmbh,gmo,gmx,godaddy,gold,goldpoint,golf,goodyear,goog,google,gop,got,grainger,graphics,gratis,green,gripe,grocery,group,gucci,guge,guide,guitars,guru,hair,hamburg,hangout,haus,hbo,hdfc,hdfcbank,health,healthcare,help,here,hermes,hiphop,hisamitsu,hitachi,hiv,hkt,hockey,holdings,holiday,homedepot,homegoods,homes,homesense,honda,horse,hospital,host,hosting,hot,hotel,hotels,hotmail,house,how,hsbc,hughes,hyatt,hyundai,ibm,icbc,ice,icu,ieee,ifm,ikano,imamat,imdb,immo,immobilien,inc,industries,infiniti,ing,ink,institute,insurance,insure,international,intuit,investments,ipiranga,irish,ismaili,ist,istanbul,itau,itv,jaguar,java,jcb,jeep,jetzt,jewelry,jio,jll,jmp,jnj,joburg,jot,joy,jpmorgan,jprs,juegos,kaufen,kddi,kerryhotels,kerryproperties,kfh,kia,kids,kim,kindle,kitchen,kiwi,koeln,komatsu,kosher,kpmg,kpn,krd,kred,kuokgroup,kyoto,lacaixa,lamborghini,lamer,land,landrover,lanxess,lasalle,lat,latino,latrobe,law,lawyer,lds,lease,leclerc,lefrak,legal,lego,lexus,lgbt,lidl,life,lifeinsurance,lifestyle,lighting,like,lilly,limited,limo,lincoln,link,live,living,llc,llp,loan,loans,locker,locus,lol,london,lotte,lotto,love,lpl,lplfinancial,ltd,ltda,lundbeck,luxe,luxury,madrid,maif,maison,makeup,man,management,mango,map,market,marketing,markets,marriott,marshalls,mattel,mba,mckinsey,med,media,meet,melbourne,meme,memorial,men,menu,merck,merckmsd,miami,microsoft,mini,mint,mit,mitsubishi,mlb,mls,mma,mobile,moda,moe,moi,mom,monash,money,monster,mormon,mortgage,moscow,moto,motorcycles,mov,movie,msd,mtn,mtr,music,nab,nagoya,navy,nba,nec,netbank,netflix,network,neustar,new,news,next,nextdirect,nexus,nfl,ngo,nhk,nico,nike,nikon,ninja,nissan,nissay,nokia,norton,now,nowruz,nowtv,nra,nrw,ntt,nyc,obi,observer,office,okinawa,olayan,olayangroup,ollo,omega,one,ong,onl,online,ooo,open,oracle,orange,organic,origins,osaka,otsuka,ott,ovh,page,panasonic,paris,pars,partners,parts,party,pay,pccw,pet,pfizer,pharmacy,phd,philips,phone,photo,photography,photos,physio,pics,pictet,pictures,pid,pin,ping,pink,pioneer,pizza,place,play,playstation,plumbing,plus,pnc,pohl,poker,politie,porn,praxi,press,prime,prod,productions,prof,progressive,promo,properties,property,protection,pru,prudential,pub,pwc,qpon,quebec,quest,racing,radio,read,realestate,realtor,realty,recipes,red,redumbrella,rehab,reise,reisen,reit,reliance,ren,rent,rentals,repair,report,republican,rest,restaurant,review,reviews,rexroth,rich,richardli,ricoh,ril,rio,rip,rocks,rodeo,rogers,room,rsvp,rugby,ruhr,run,rwe,ryukyu,saarland,safe,safety,sakura,sale,salon,samsclub,samsung,sandvik,sandvikcoromant,sanofi,sap,sarl,sas,save,saxo,sbi,sbs,scb,schaeffler,schmidt,scholarships,school,schule,schwarz,science,scot,search,seat,secure,security,seek,select,sener,services,seven,sew,sex,sexy,sfr,shangrila,sharp,shell,shia,shiksha,shoes,shop,shopping,shouji,show,silk,sina,singles,site,ski,skin,sky,skype,sling,smart,smile,sncf,soccer,social,softbank,software,sohu,solar,solutions,song,sony,soy,spa,space,sport,spot,srl,stada,staples,star,statebank,statefarm,stc,stcgroup,stockholm,storage,store,stream,studio,study,style,sucks,supplies,supply,support,surf,surgery,suzuki,swatch,swiss,sydney,systems,tab,taipei,talk,taobao,target,tatamotors,tatar,tattoo,tax,taxi,tci,tdk,team,tech,technology,temasek,tennis,teva,thd,theater,theatre,tiaa,tickets,tienda,tips,tires,tirol,tjmaxx,tjx,tkmaxx,tmall,today,tokyo,tools,top,toray,toshiba,total,tours,town,toyota,toys,trade,trading,training,travel,travelers,travelersinsurance,trust,trv,tube,tui,tunes,tushu,tvs,ubank,ubs,unicom,university,uno,uol,ups,vacations,vana,vanguard,vegas,ventures,verisign,versicherung,vet,viajes,video,vig,viking,villas,vin,vip,virgin,visa,vision,viva,vivo,vlaanderen,vodka,volvo,vote,voting,voto,voyage,wales,walmart,walter,wang,wanggou,watch,watches,weather,weatherchannel,web,webcam,weber,website,wed,wedding,weibo,weir,whoswho,wien,wiki,williamhill,win,windows,wine,winners,wme,woodside,work,works,world,wow,wtc,wtf,xbox,xerox,xin,xyz,yachts,yahoo,yamaxun,yandex,yodobashi,yoga,yokohama,you,youtube,yun,zappos,zara,zero,zip,zone,zuerich,~co.krd,~edu.krd,~art.pl,~gliwice.pl,~krakow.pl,~poznan.pl,~wroc.pl,~zakopane.pl,~cc.ua,~inf.ua,~ltd.ua,~1sol.pk,~611.to,~a2hosted.com,~cpserver.com,~abasthan.app,~abyme.dev,~activetrail.biz,~myaddr.dev,~myaddr.io,~dyn.addr.tools,~myaddr.tools,~adobeaemcloud.com,~*.dev.adobeaemcloud.com,~aem.live,~hlx.live,~adobeaemcloud.net,~aem.network,~aem.page,~hlx.page,~aem.reviews,~adobeio-static.net,~adobeioruntime.net,~africa.com,~agental.site,~*.auiusercontent.com,~agilevibes.app,~beep.pl,~aiven.app,~*.aivencloud.com,~aiwebinfra.app,~akadns.net,~akamai.net,~akamai-staging.net,~akamaiedge.net,~akamaiedge-staging.net,~akamaihd.net,~akamaihd-staging.net,~akamaiorigin.net,~akamaiorigin-staging.net,~akamaized.net,~akamaized-staging.net,~edgekey.net,~edgekey-staging.net,~edgesuite.net,~edgesuite-staging.net,~barsy.ca,~*.compute.estate,~*.alces.network,~alibabacloudcs.com,~*.ztna-dingtalk.com,~ms.fun,~ms.show,~kasserver.com,~altervista.org,~alwaysdata.net,~myamaze.net,~execute-api.cn-north-1.amazonaws.com.cn,~execute-api.cn-northwest-1.amazonaws.com.cn,~execute-api.af-south-1.amazonaws.com,~execute-api.ap-east-1.amazonaws.com,~execute-api.ap-northeast-1.amazonaws.com,~execute-api.ap-northeast-2.amazonaws.com,~execute-api.ap-northeast-3.amazonaws.com,~execute-api.ap-south-1.amazonaws.com,~execute-api.ap-south-2.amazonaws.com,~execute-api.ap-southeast-1.amazonaws.com,~execute-api.ap-southeast-2.amazonaws.com,~execute-api.ap-southeast-3.amazonaws.com,~execute-api.ap-southeast-4.amazonaws.com,~execute-api.ap-southeast-5.amazonaws.com,~execute-api.ca-central-1.amazonaws.com,~execute-api.ca-west-1.amazonaws.com,~execute-api.eu-central-1.amazonaws.com,~execute-api.eu-central-2.amazonaws.com,~execute-api.eu-north-1.amazonaws.com,~execute-api.eu-south-1.amazonaws.com,~execute-api.eu-south-2.amazonaws.com,~execute-api.eu-west-1.amazonaws.com,~execute-api.eu-west-2.amazonaws.com,~execute-api.eu-west-3.amazonaws.com,~execute-api.il-central-1.amazonaws.com,~execute-api.me-central-1.amazonaws.com,~execute-api.me-south-1.amazonaws.com,~execute-api.sa-east-1.amazonaws.com,~execute-api.us-east-1.amazonaws.com,~execute-api.us-east-2.amazonaws.com,~execute-api.us-gov-east-1.amazonaws.com,~execute-api.us-gov-west-1.amazonaws.com,~execute-api.us-west-1.amazonaws.com,~execute-api.us-west-2.amazonaws.com,~consent-portal.bedrock-agentcore.ap-northeast-1.amazonaws.com,~consent-portal.bedrock-agentcore.ap-northeast-2.amazonaws.com,~consent-portal.bedrock-agentcore.ap-south-1.amazonaws.com,~consent-portal.bedrock-agentcore.ap-south-2.amazonaws.com,~consent-portal.bedrock-agentcore.ap-southeast-1.amazonaws.com,~consent-portal.bedrock-agentcore.ap-southeast-2.amazonaws.com,~consent-portal.bedrock-agentcore.ap-southeast-5.amazonaws.com,~consent-portal.bedrock-agentcore.ap-southeast-7.amazonaws.com,~consent-portal.bedrock-agentcore.ca-central-1.amazonaws.com,~consent-portal.bedrock-agentcore.eu-central-1.amazonaws.com,~consent-portal.bedrock-agentcore.eu-north-1.amazonaws.com,~consent-portal.bedrock-agentcore.eu-south-1.amazonaws.com,~consent-portal.bedrock-agentcore.eu-south-2.amazonaws.com,~consent-portal.bedrock-agentcore.eu-west-1.amazonaws.com,~consent-portal.bedrock-agentcore.eu-west-2.amazonaws.com,~consent-portal.bedrock-agentcore.eu-west-3.amazonaws.com,~consent-portal.bedrock-agentcore.sa-east-1.amazonaws.com,~consent-portal.bedrock-agentcore.us-east-1.amazonaws.com,~consent-portal.bedrock-agentcore.us-east-2.amazonaws.com,~consent-portal.bedrock-agentcore.us-gov-west-1.amazonaws.com,~consent-portal.bedrock-agentcore.us-west-1.amazonaws.com,~consent-portal.bedrock-agentcore.us-west-2.amazonaws.com,~cloudfront.net,~auth.af-south-1.amazoncognito.com,~auth.ap-east-1.amazoncognito.com,~auth.ap-east-2.amazoncognito.com,~auth.ap-northeast-1.amazoncognito.com,~auth.ap-northeast-2.amazoncognito.com,~auth.ap-northeast-3.amazoncognito.com,~auth.ap-south-1.amazoncognito.com,~auth.ap-south-2.amazoncognito.com,~auth.ap-southeast-1.amazoncognito.com,~auth.ap-southeast-2.amazoncognito.com,~auth.ap-southeast-3.amazoncognito.com,~auth.ap-southeast-4.amazoncognito.com,~auth.ap-southeast-5.amazoncognito.com,~auth.ap-southeast-6.amazoncognito.com,~auth.ap-southeast-7.amazoncognito.com,~auth.ca-central-1.amazoncognito.com,~auth.ca-west-1.amazoncognito.com,~auth.eu-central-1.amazoncognito.com,~auth.eu-central-2.amazoncognito.com,~auth.eu-north-1.amazoncognito.com,~auth.eu-south-1.amazoncognito.com,~auth.eu-south-2.amazoncognito.com,~auth.eu-west-1.amazoncognito.com,~auth.eu-west-2.amazoncognito.com,~auth.eu-west-3.amazoncognito.com,~auth.il-central-1.amazoncognito.com,~auth.me-central-1.amazoncognito.com,~auth.me-south-1.amazoncognito.com,~auth.mx-central-1.amazoncognito.com,~auth.sa-east-1.amazoncognito.com,~auth.us-east-1.amazoncognito.com,~auth-fips.us-east-1.amazoncognito.com,~auth.us-east-2.amazoncognito.com,~auth-fips.us-east-2.amazoncognito.com,~auth-fips.us-gov-east-1.amazoncognito.com,~auth-fips.us-gov-west-1.amazoncognito.com,~auth.us-west-1.amazoncognito.com,~auth-fips.us-west-1.amazoncognito.com,~auth.us-west-2.amazoncognito.com,~auth-fips.us-west-2.amazoncognito.com,~auth.cognito-idp.eusc-de-east-1.on.amazonwebservices.eu,~*.compute.amazonaws.com.cn,~*.compute.amazonaws.com,~*.compute-1.amazonaws.com,~us-east-1.amazonaws.com,~emrappui-prod.cn-north-1.amazonaws.com.cn,~emrnotebooks-prod.cn-north-1.amazonaws.com.cn,~emrstudio-prod.cn-north-1.amazonaws.com.cn,~emrappui-prod.cn-northwest-1.amazonaws.com.cn,~emrnotebooks-prod.cn-northwest-1.amazonaws.com.cn,~emrstudio-prod.cn-northwest-1.amazonaws.com.cn,~emrappui-prod.af-south-1.amazonaws.com,~emrnotebooks-prod.af-south-1.amazonaws.com,~emrstudio-prod.af-south-1.amazonaws.com,~emrappui-prod.ap-east-1.amazonaws.com,~emrnotebooks-prod.ap-east-1.amazonaws.com,~emrstudio-prod.ap-east-1.amazonaws.com,~emrappui-prod.ap-northeast-1.amazonaws.com,~emrnotebooks-prod.ap-northeast-1.amazonaws.com,~emrstudio-prod.ap-northeast-1.amazonaws.com,~emrappui-prod.ap-northeast-2.amazonaws.com,~emrnotebooks-prod.ap-northeast-2.amazonaws.com,~emrstudio-prod.ap-northeast-2.amazonaws.com,~emrappui-prod.ap-northeast-3.amazonaws.com,~emrnotebooks-prod.ap-northeast-3.amazonaws.com,~emrstudio-prod.ap-northeast-3.amazonaws.com,~emrappui-prod.ap-south-1.amazonaws.com,~emrnotebooks-prod.ap-south-1.amazonaws.com,~emrstudio-prod.ap-south-1.amazonaws.com,~emrappui-prod.ap-south-2.amazonaws.com,~emrnotebooks-prod.ap-south-2.amazonaws.com,~emrstudio-prod.ap-south-2.amazonaws.com,~emrappui-prod.ap-southeast-1.amazonaws.com,~emrnotebooks-prod.ap-southeast-1.amazonaws.com,~emrstudio-prod.ap-southeast-1.amazonaws.com,~emrappui-prod.ap-southeast-2.amazonaws.com,~emrnotebooks-prod.ap-southeast-2.amazonaws.com,~emrstudio-prod.ap-southeast-2.amazonaws.com,~emrappui-prod.ap-southeast-3.amazonaws.com,~emrnotebooks-prod.ap-southeast-3.amazonaws.com,~emrstudio-prod.ap-southeast-3.amazonaws.com,~emrappui-prod.ap-southeast-4.amazonaws.com,~emrnotebooks-prod.ap-southeast-4.amazonaws.com,~emrstudio-prod.ap-southeast-4.amazonaws.com,~emrappui-prod.ca-central-1.amazonaws.com,~emrnotebooks-prod.ca-central-1.amazonaws.com,~emrstudio-prod.ca-central-1.amazonaws.com,~emrappui-prod.ca-west-1.amazonaws.com,~emrnotebooks-prod.ca-west-1.amazonaws.com,~emrstudio-prod.ca-west-1.amazonaws.com,~emrappui-prod.eu-central-1.amazonaws.com,~emrnotebooks-prod.eu-central-1.amazonaws.com,~emrstudio-prod.eu-central-1.amazonaws.com,~emrappui-prod.eu-central-2.amazonaws.com,~emrnotebooks-prod.eu-central-2.amazonaws.com,~emrstudio-prod.eu-central-2.amazonaws.com,~emrappui-prod.eu-north-1.amazonaws.com,~emrnotebooks-prod.eu-north-1.amazonaws.com,~emrstudio-prod.eu-north-1.amazonaws.com,~emrappui-prod.eu-south-1.amazonaws.com,~emrnotebooks-prod.eu-south-1.amazonaws.com,~emrstudio-prod.eu-south-1.amazonaws.com,~emrappui-prod.eu-south-2.amazonaws.com,~emrnotebooks-prod.eu-south-2.amazonaws.com,~emrstudio-prod.eu-south-2.amazonaws.com,~emrappui-prod.eu-west-1.amazonaws.com,~emrnotebooks-prod.eu-west-1.amazonaws.com,~emrstudio-prod.eu-west-1.amazonaws.com,~emrappui-prod.eu-west-2.amazonaws.com,~emrnotebooks-prod.eu-west-2.amazonaws.com,~emrstudio-prod.eu-west-2.amazonaws.com,~emrappui-prod.eu-west-3.amazonaws.com,~emrnotebooks-prod.eu-west-3.amazonaws.com,~emrstudio-prod.eu-west-3.amazonaws.com,~emrappui-prod.il-central-1.amazonaws.com,~emrnotebooks-prod.il-central-1.amazonaws.com,~emrstudio-prod.il-central-1.amazonaws.com,~emrappui-prod.me-central-1.amazonaws.com,~emrnotebooks-prod.me-central-1.amazonaws.com,~emrstudio-prod.me-central-1.amazonaws.com,~emrappui-prod.me-south-1.amazonaws.com,~emrnotebooks-prod.me-south-1.amazonaws.com,~emrstudio-prod.me-south-1.amazonaws.com,~emrappui-prod.sa-east-1.amazonaws.com,~emrnotebooks-prod.sa-east-1.amazonaws.com,~emrstudio-prod.sa-east-1.amazonaws.com,~emrappui-prod.us-east-1.amazonaws.com,~emrnotebooks-prod.us-east-1.amazonaws.com,~emrstudio-prod.us-east-1.amazonaws.com,~emrappui-prod.us-east-2.amazonaws.com,~emrnotebooks-prod.us-east-2.amazonaws.com,~emrstudio-prod.us-east-2.amazonaws.com,~emrappui-prod.us-gov-east-1.amazonaws.com,~emrnotebooks-prod.us-gov-east-1.amazonaws.com,~emrstudio-prod.us-gov-east-1.amazonaws.com,~emrappui-prod.us-gov-west-1.amazonaws.com,~emrnotebooks-prod.us-gov-west-1.amazonaws.com,~emrstudio-prod.us-gov-west-1.amazonaws.com,~emrappui-prod.us-west-1.amazonaws.com,~emrnotebooks-prod.us-west-1.amazonaws.com,~emrstudio-prod.us-west-1.amazonaws.com,~emrappui-prod.us-west-2.amazonaws.com,~emrnotebooks-prod.us-west-2.amazonaws.com,~emrstudio-prod.us-west-2.amazonaws.com,~amazonlightsail.com,~*.ap-east-1.cs.amazonlightsail.com,~*.ap-northeast-1.cs.amazonlightsail.com,~*.ap-northeast-2.cs.amazonlightsail.com,~*.ap-south-1.cs.amazonlightsail.com,~*.ap-southeast-1.cs.amazonlightsail.com,~*.ap-southeast-2.cs.amazonlightsail.com,~*.ap-southeast-3.cs.amazonlightsail.com,~*.ap-southeast-5.cs.amazonlightsail.com,~*.ca-central-1.cs.amazonlightsail.com,~*.eu-central-1.cs.amazonlightsail.com,~*.eu-north-1.cs.amazonlightsail.com,~*.eu-south-2.cs.amazonlightsail.com,~*.eu-west-1.cs.amazonlightsail.com,~*.eu-west-2.cs.amazonlightsail.com,~*.eu-west-3.cs.amazonlightsail.com,~*.sa-east-1.cs.amazonlightsail.com,~*.us-east-1.cs.amazonlightsail.com,~*.us-east-2.cs.amazonlightsail.com,~*.us-west-2.cs.amazonlightsail.com,~*.airflow.af-south-1.on.aws,~*.airflow.ap-east-1.on.aws,~*.airflow.ap-northeast-1.on.aws,~*.airflow.ap-northeast-2.on.aws,~*.airflow.ap-northeast-3.on.aws,~*.airflow.ap-south-1.on.aws,~*.airflow.ap-south-2.on.aws,~*.airflow.ap-southeast-1.on.aws,~*.airflow.ap-southeast-2.on.aws,~*.airflow.ap-southeast-3.on.aws,~*.airflow.ap-southeast-4.on.aws,~*.airflow.ap-southeast-5.on.aws,~*.airflow.ap-southeast-7.on.aws,~*.airflow.ca-central-1.on.aws,~*.airflow.ca-west-1.on.aws,~*.airflow.eu-central-1.on.aws,~*.airflow.eu-central-2.on.aws,~*.airflow.eu-north-1.on.aws,~*.airflow.eu-south-1.on.aws,~*.airflow.eu-south-2.on.aws,~*.airflow.eu-west-1.on.aws,~*.airflow.eu-west-2.on.aws,~*.airflow.eu-west-3.on.aws,~*.airflow.il-central-1.on.aws,~*.airflow.me-central-1.on.aws,~*.airflow.me-south-1.on.aws,~*.airflow.sa-east-1.on.aws,~*.airflow.us-east-1.on.aws,~*.airflow.us-east-2.on.aws,~*.airflow.us-west-1.on.aws,~*.airflow.us-west-2.on.aws,~*.cn-north-1.airflow.amazonaws.com.cn,~*.cn-northwest-1.airflow.amazonaws.com.cn,~*.airflow.cn-north-1.on.amazonwebservices.com.cn,~*.airflow.cn-northwest-1.on.amazonwebservices.com.cn,~*.af-south-1.airflow.amazonaws.com,~*.ap-east-1.airflow.amazonaws.com,~*.ap-northeast-1.airflow.amazonaws.com,~*.ap-northeast-2.airflow.amazonaws.com,~*.ap-northeast-3.airflow.amazonaws.com,~*.ap-south-1.airflow.amazonaws.com,~*.ap-south-2.airflow.amazonaws.com,~*.ap-southeast-1.airflow.amazonaws.com,~*.ap-southeast-2.airflow.amazonaws.com,~*.ap-southeast-3.airflow.amazonaws.com,~*.ap-southeast-4.airflow.amazonaws.com,~*.ap-southeast-5.airflow.amazonaws.com,~*.ap-southeast-7.airflow.amazonaws.com,~*.ca-central-1.airflow.amazonaws.com,~*.ca-west-1.airflow.amazonaws.com,~*.eu-central-1.airflow.amazonaws.com,~*.eu-central-2.airflow.amazonaws.com,~*.eu-north-1.airflow.amazonaws.com,~*.eu-south-1.airflow.amazonaws.com,~*.eu-south-2.airflow.amazonaws.com,~*.eu-west-1.airflow.amazonaws.com,~*.eu-west-2.airflow.amazonaws.com,~*.eu-west-3.airflow.amazonaws.com,~*.il-central-1.airflow.amazonaws.com,~*.me-central-1.airflow.amazonaws.com,~*.me-south-1.airflow.amazonaws.com,~*.sa-east-1.airflow.amazonaws.com,~*.us-east-1.airflow.amazonaws.com,~*.us-east-2.airflow.amazonaws.com,~*.us-west-1.airflow.amazonaws.com,~*.us-west-2.airflow.amazonaws.com,~*.rds.cn-north-1.amazonaws.com.cn,~*.rds.cn-northwest-1.amazonaws.com.cn,~*.af-south-1.rds.amazonaws.com,~*.ap-east-1.rds.amazonaws.com,~*.ap-east-2.rds.amazonaws.com,~*.ap-northeast-1.rds.amazonaws.com,~*.ap-northeast-2.rds.amazonaws.com,~*.ap-northeast-3.rds.amazonaws.com,~*.ap-south-1.rds.amazonaws.com,~*.ap-south-2.rds.amazonaws.com,~*.ap-southeast-1.rds.amazonaws.com,~*.ap-southeast-2.rds.amazonaws.com,~*.ap-southeast-3.rds.amazonaws.com,~*.ap-southeast-4.rds.amazonaws.com,~*.ap-southeast-5.rds.amazonaws.com,~*.ap-southeast-6.rds.amazonaws.com,~*.ap-southeast-7.rds.amazonaws.com,~*.ca-central-1.rds.amazonaws.com,~*.ca-west-1.rds.amazonaws.com,~*.eu-central-1.rds.amazonaws.com,~*.eu-central-2.rds.amazonaws.com,~*.eu-west-1.rds.amazonaws.com,~*.eu-west-2.rds.amazonaws.com,~*.eu-west-3.rds.amazonaws.com,~*.il-central-1.rds.amazonaws.com,~*.me-central-1.rds.amazonaws.com,~*.me-south-1.rds.amazonaws.com,~*.mx-central-1.rds.amazonaws.com,~*.sa-east-1.rds.amazonaws.com,~*.us-east-1.rds.amazonaws.com,~*.us-east-2.rds.amazonaws.com,~*.us-gov-east-1.rds.amazonaws.com,~*.us-gov-west-1.rds.amazonaws.com,~*.us-northeast-1.rds.amazonaws.com,~*.us-west-1.rds.amazonaws.com,~*.us-west-2.rds.amazonaws.com,~s3.dualstack.cn-north-1.amazonaws.com.cn,~s3-accesspoint.dualstack.cn-north-1.amazonaws.com.cn,~s3-website.dualstack.cn-north-1.amazonaws.com.cn,~s3.cn-north-1.amazonaws.com.cn,~s3-accesspoint.cn-north-1.amazonaws.com.cn,~s3-deprecated.cn-north-1.amazonaws.com.cn,~s3-object-lambda.cn-north-1.amazonaws.com.cn,~s3-website.cn-north-1.amazonaws.com.cn,~s3.dualstack.cn-northwest-1.amazonaws.com.cn,~s3-accesspoint.dualstack.cn-northwest-1.amazonaws.com.cn,~s3.cn-northwest-1.amazonaws.com.cn,~s3-accesspoint.cn-northwest-1.amazonaws.com.cn,~s3-object-lambda.cn-northwest-1.amazonaws.com.cn,~s3-website.cn-northwest-1.amazonaws.com.cn,~s3.dualstack.af-south-1.amazonaws.com,~s3-accesspoint.dualstack.af-south-1.amazonaws.com,~s3-website.dualstack.af-south-1.amazonaws.com,~s3.af-south-1.amazonaws.com,~s3-accesspoint.af-south-1.amazonaws.com,~s3-object-lambda.af-south-1.amazonaws.com,~s3-website.af-south-1.amazonaws.com,~s3.dualstack.ap-east-1.amazonaws.com,~s3-accesspoint.dualstack.ap-east-1.amazonaws.com,~s3.ap-east-1.amazonaws.com,~s3-accesspoint.ap-east-1.amazonaws.com,~s3-object-lambda.ap-east-1.amazonaws.com,~s3-website.ap-east-1.amazonaws.com,~s3.dualstack.ap-northeast-1.amazonaws.com,~s3-accesspoint.dualstack.ap-northeast-1.amazonaws.com,~s3-website.dualstack.ap-northeast-1.amazonaws.com,~s3.ap-northeast-1.amazonaws.com,~s3-accesspoint.ap-northeast-1.amazonaws.com,~s3-object-lambda.ap-northeast-1.amazonaws.com,~s3-website.ap-northeast-1.amazonaws.com,~s3.dualstack.ap-northeast-2.amazonaws.com,~s3-accesspoint.dualstack.ap-northeast-2.amazonaws.com,~s3-website.dualstack.ap-northeast-2.amazonaws.com,~s3.ap-northeast-2.amazonaws.com,~s3-accesspoint.ap-northeast-2.amazonaws.com,~s3-object-lambda.ap-northeast-2.amazonaws.com,~s3-website.ap-northeast-2.amazonaws.com,~s3.dualstack.ap-northeast-3.amazonaws.com,~s3-accesspoint.dualstack.ap-northeast-3.amazonaws.com,~s3-website.dualstack.ap-northeast-3.amazonaws.com,~s3.ap-northeast-3.amazonaws.com,~s3-accesspoint.ap-northeast-3.amazonaws.com,~s3-object-lambda.ap-northeast-3.amazonaws.com,~s3-website.ap-northeast-3.amazonaws.com,~s3.dualstack.ap-south-1.amazonaws.com,~s3-accesspoint.dualstack.ap-south-1.amazonaws.com,~s3-website.dualstack.ap-south-1.amazonaws.com,~s3.ap-south-1.amazonaws.com,~s3-accesspoint.ap-south-1.amazonaws.com,~s3-object-lambda.ap-south-1.amazonaws.com,~s3-website.ap-south-1.amazonaws.com,~s3.dualstack.ap-south-2.amazonaws.com,~s3-accesspoint.dualstack.ap-south-2.amazonaws.com,~s3-website.dualstack.ap-south-2.amazonaws.com,~s3.ap-south-2.amazonaws.com,~s3-accesspoint.ap-south-2.amazonaws.com,~s3-object-lambda.ap-south-2.amazonaws.com,~s3-website.ap-south-2.amazonaws.com,~s3.dualstack.ap-southeast-1.amazonaws.com,~s3-accesspoint.dualstack.ap-southeast-1.amazonaws.com,~s3-website.dualstack.ap-southeast-1.amazonaws.com,~s3.ap-southeast-1.amazonaws.com,~s3-accesspoint.ap-southeast-1.amazonaws.com,~s3-object-lambda.ap-southeast-1.amazonaws.com,~s3-website.ap-southeast-1.amazonaws.com,~s3.dualstack.ap-southeast-2.amazonaws.com,~s3-accesspoint.dualstack.ap-southeast-2.amazonaws.com,~s3-website.dualstack.ap-southeast-2.amazonaws.com,~s3.ap-southeast-2.amazonaws.com,~s3-accesspoint.ap-southeast-2.amazonaws.com,~s3-object-lambda.ap-southeast-2.amazonaws.com,~s3-website.ap-southeast-2.amazonaws.com,~s3.dualstack.ap-southeast-3.amazonaws.com,~s3-accesspoint.dualstack.ap-southeast-3.amazonaws.com,~s3-website.dualstack.ap-southeast-3.amazonaws.com,~s3.ap-southeast-3.amazonaws.com,~s3-accesspoint.ap-southeast-3.amazonaws.com,~s3-object-lambda.ap-southeast-3.amazonaws.com,~s3-website.ap-southeast-3.amazonaws.com,~s3.dualstack.ap-southeast-4.amazonaws.com,~s3-accesspoint.dualstack.ap-southeast-4.amazonaws.com,~s3-website.dualstack.ap-southeast-4.amazonaws.com,~s3.ap-southeast-4.amazonaws.com,~s3-accesspoint.ap-southeast-4.amazonaws.com,~s3-object-lambda.ap-southeast-4.amazonaws.com,~s3-website.ap-southeast-4.amazonaws.com,~s3.dualstack.ap-southeast-5.amazonaws.com,~s3-accesspoint.dualstack.ap-southeast-5.amazonaws.com,~s3-website.dualstack.ap-southeast-5.amazonaws.com,~s3.ap-southeast-5.amazonaws.com,~s3-accesspoint.ap-southeast-5.amazonaws.com,~s3-deprecated.ap-southeast-5.amazonaws.com,~s3-object-lambda.ap-southeast-5.amazonaws.com,~s3-website.ap-southeast-5.amazonaws.com,~s3.dualstack.ca-central-1.amazonaws.com,~s3-accesspoint.dualstack.ca-central-1.amazonaws.com,~s3-accesspoint-fips.dualstack.ca-central-1.amazonaws.com,~s3-fips.dualstack.ca-central-1.amazonaws.com,~s3-website.dualstack.ca-central-1.amazonaws.com,~s3.ca-central-1.amazonaws.com,~s3-accesspoint.ca-central-1.amazonaws.com,~s3-accesspoint-fips.ca-central-1.amazonaws.com,~s3-fips.ca-central-1.amazonaws.com,~s3-object-lambda.ca-central-1.amazonaws.com,~s3-website.ca-central-1.amazonaws.com,~s3.dualstack.ca-west-1.amazonaws.com,~s3-accesspoint.dualstack.ca-west-1.amazonaws.com,~s3-accesspoint-fips.dualstack.ca-west-1.amazonaws.com,~s3-fips.dualstack.ca-west-1.amazonaws.com,~s3-website.dualstack.ca-west-1.amazonaws.com,~s3.ca-west-1.amazonaws.com,~s3-accesspoint.ca-west-1.amazonaws.com,~s3-accesspoint-fips.ca-west-1.amazonaws.com,~s3-fips.ca-west-1.amazonaws.com,~s3-object-lambda.ca-west-1.amazonaws.com,~s3-website.ca-west-1.amazonaws.com,~s3.dualstack.eu-central-1.amazonaws.com,~s3-accesspoint.dualstack.eu-central-1.amazonaws.com,~s3-website.dualstack.eu-central-1.amazonaws.com,~s3.eu-central-1.amazonaws.com,~s3-accesspoint.eu-central-1.amazonaws.com,~s3-object-lambda.eu-central-1.amazonaws.com,~s3-website.eu-central-1.amazonaws.com,~s3.dualstack.eu-central-2.amazonaws.com,~s3-accesspoint.dualstack.eu-central-2.amazonaws.com,~s3-website.dualstack.eu-central-2.amazonaws.com,~s3.eu-central-2.amazonaws.com,~s3-accesspoint.eu-central-2.amazonaws.com,~s3-object-lambda.eu-central-2.amazonaws.com,~s3-website.eu-central-2.amazonaws.com,~s3.dualstack.eu-north-1.amazonaws.com,~s3-accesspoint.dualstack.eu-north-1.amazonaws.com,~s3.eu-north-1.amazonaws.com,~s3-accesspoint.eu-north-1.amazonaws.com,~s3-object-lambda.eu-north-1.amazonaws.com,~s3-website.eu-north-1.amazonaws.com,~s3.dualstack.eu-south-1.amazonaws.com,~s3-accesspoint.dualstack.eu-south-1.amazonaws.com,~s3-website.dualstack.eu-south-1.amazonaws.com,~s3.eu-south-1.amazonaws.com,~s3-accesspoint.eu-south-1.amazonaws.com,~s3-object-lambda.eu-south-1.amazonaws.com,~s3-website.eu-south-1.amazonaws.com,~s3.dualstack.eu-south-2.amazonaws.com,~s3-accesspoint.dualstack.eu-south-2.amazonaws.com,~s3-website.dualstack.eu-south-2.amazonaws.com,~s3.eu-south-2.amazonaws.com,~s3-accesspoint.eu-south-2.amazonaws.com,~s3-object-lambda.eu-south-2.amazonaws.com,~s3-website.eu-south-2.amazonaws.com,~s3.dualstack.eu-west-1.amazonaws.com,~s3-accesspoint.dualstack.eu-west-1.amazonaws.com,~s3-website.dualstack.eu-west-1.amazonaws.com,~s3.eu-west-1.amazonaws.com,~s3-accesspoint.eu-west-1.amazonaws.com,~s3-deprecated.eu-west-1.amazonaws.com,~s3-object-lambda.eu-west-1.amazonaws.com,~s3-website.eu-west-1.amazonaws.com,~s3.dualstack.eu-west-2.amazonaws.com,~s3-accesspoint.dualstack.eu-west-2.amazonaws.com,~s3.eu-west-2.amazonaws.com,~s3-accesspoint.eu-west-2.amazonaws.com,~s3-object-lambda.eu-west-2.amazonaws.com,~s3-website.eu-west-2.amazonaws.com,~s3.dualstack.eu-west-3.amazonaws.com,~s3-accesspoint.dualstack.eu-west-3.amazonaws.com,~s3-website.dualstack.eu-west-3.amazonaws.com,~s3.eu-west-3.amazonaws.com,~s3-accesspoint.eu-west-3.amazonaws.com,~s3-object-lambda.eu-west-3.amazonaws.com,~s3-website.eu-west-3.amazonaws.com,~s3.dualstack.il-central-1.amazonaws.com,~s3-accesspoint.dualstack.il-central-1.amazonaws.com,~s3-website.dualstack.il-central-1.amazonaws.com,~s3.il-central-1.amazonaws.com,~s3-accesspoint.il-central-1.amazonaws.com,~s3-object-lambda.il-central-1.amazonaws.com,~s3-website.il-central-1.amazonaws.com,~s3.dualstack.me-central-1.amazonaws.com,~s3-accesspoint.dualstack.me-central-1.amazonaws.com,~s3-website.dualstack.me-central-1.amazonaws.com,~s3.me-central-1.amazonaws.com,~s3-accesspoint.me-central-1.amazonaws.com,~s3-object-lambda.me-central-1.amazonaws.com,~s3-website.me-central-1.amazonaws.com,~s3.dualstack.me-south-1.amazonaws.com,~s3-accesspoint.dualstack.me-south-1.amazonaws.com,~s3.me-south-1.amazonaws.com,~s3-accesspoint.me-south-1.amazonaws.com,~s3-object-lambda.me-south-1.amazonaws.com,~s3-website.me-south-1.amazonaws.com,~s3.amazonaws.com,~s3-1.amazonaws.com,~s3-ap-east-1.amazonaws.com,~s3-ap-northeast-1.amazonaws.com,~s3-ap-northeast-2.amazonaws.com,~s3-ap-northeast-3.amazonaws.com,~s3-ap-south-1.amazonaws.com,~s3-ap-southeast-1.amazonaws.com,~s3-ap-southeast-2.amazonaws.com,~s3-ca-central-1.amazonaws.com,~s3-eu-central-1.amazonaws.com,~s3-eu-north-1.amazonaws.com,~s3-eu-west-1.amazonaws.com,~s3-eu-west-2.amazonaws.com,~s3-eu-west-3.amazonaws.com,~s3-external-1.amazonaws.com,~s3-fips-us-gov-east-1.amazonaws.com,~s3-fips-us-gov-west-1.amazonaws.com,~mrap.accesspoint.s3-global.amazonaws.com,~s3-me-south-1.amazonaws.com,~s3-sa-east-1.amazonaws.com,~s3-us-east-2.amazonaws.com,~s3-us-gov-east-1.amazonaws.com,~s3-us-gov-west-1.amazonaws.com,~s3-us-west-1.amazonaws.com,~s3-us-west-2.amazonaws.com,~s3-website-ap-northeast-1.amazonaws.com,~s3-website-ap-southeast-1.amazonaws.com,~s3-website-ap-southeast-2.amazonaws.com,~s3-website-eu-west-1.amazonaws.com,~s3-website-sa-east-1.amazonaws.com,~s3-website-us-east-1.amazonaws.com,~s3-website-us-gov-west-1.amazonaws.com,~s3-website-us-west-1.amazonaws.com,~s3-website-us-west-2.amazonaws.com,~s3.dualstack.sa-east-1.amazonaws.com,~s3-accesspoint.dualstack.sa-east-1.amazonaws.com,~s3-website.dualstack.sa-east-1.amazonaws.com,~s3.sa-east-1.amazonaws.com,~s3-accesspoint.sa-east-1.amazonaws.com,~s3-object-lambda.sa-east-1.amazonaws.com,~s3-website.sa-east-1.amazonaws.com,~s3.dualstack.us-east-1.amazonaws.com,~s3-accesspoint.dualstack.us-east-1.amazonaws.com,~s3-accesspoint-fips.dualstack.us-east-1.amazonaws.com,~s3-fips.dualstack.us-east-1.amazonaws.com,~s3-website.dualstack.us-east-1.amazonaws.com,~s3.us-east-1.amazonaws.com,~s3-accesspoint.us-east-1.amazonaws.com,~s3-accesspoint-fips.us-east-1.amazonaws.com,~s3-deprecated.us-east-1.amazonaws.com,~s3-fips.us-east-1.amazonaws.com,~s3-object-lambda.us-east-1.amazonaws.com,~s3-website.us-east-1.amazonaws.com,~s3.dualstack.us-east-2.amazonaws.com,~s3-accesspoint.dualstack.us-east-2.amazonaws.com,~s3-accesspoint-fips.dualstack.us-east-2.amazonaws.com,~s3-fips.dualstack.us-east-2.amazonaws.com,~s3-website.dualstack.us-east-2.amazonaws.com,~s3.us-east-2.amazonaws.com,~s3-accesspoint.us-east-2.amazonaws.com,~s3-accesspoint-fips.us-east-2.amazonaws.com,~s3-deprecated.us-east-2.amazonaws.com,~s3-fips.us-east-2.amazonaws.com,~s3-object-lambda.us-east-2.amazonaws.com,~s3-website.us-east-2.amazonaws.com,~s3.dualstack.us-gov-east-1.amazonaws.com,~s3-accesspoint.dualstack.us-gov-east-1.amazonaws.com,~s3-accesspoint-fips.dualstack.us-gov-east-1.amazonaws.com,~s3-fips.dualstack.us-gov-east-1.amazonaws.com,~s3-website.dualstack.us-gov-east-1.amazonaws.com,~s3.us-gov-east-1.amazonaws.com,~s3-accesspoint.us-gov-east-1.amazonaws.com,~s3-accesspoint-fips.us-gov-east-1.amazonaws.com,~s3-fips.us-gov-east-1.amazonaws.com,~s3-object-lambda.us-gov-east-1.amazonaws.com,~s3-website.us-gov-east-1.amazonaws.com,~s3.dualstack.us-gov-west-1.amazonaws.com,~s3-accesspoint.dualstack.us-gov-west-1.amazonaws.com,~s3-accesspoint-fips.dualstack.us-gov-west-1.amazonaws.com,~s3-fips.dualstack.us-gov-west-1.amazonaws.com,~s3-website.dualstack.us-gov-west-1.amazonaws.com,~s3.us-gov-west-1.amazonaws.com,~s3-accesspoint.us-gov-west-1.amazonaws.com,~s3-accesspoint-fips.us-gov-west-1.amazonaws.com,~s3-fips.us-gov-west-1.amazonaws.com,~s3-object-lambda.us-gov-west-1.amazonaws.com,~s3-website.us-gov-west-1.amazonaws.com,~s3.dualstack.us-west-1.amazonaws.com,~s3-accesspoint.dualstack.us-west-1.amazonaws.com,~s3-accesspoint-fips.dualstack.us-west-1.amazonaws.com,~s3-fips.dualstack.us-west-1.amazonaws.com,~s3-website.dualstack.us-west-1.amazonaws.com,~s3.us-west-1.amazonaws.com,~s3-accesspoint.us-west-1.amazonaws.com,~s3-accesspoint-fips.us-west-1.amazonaws.com,~s3-fips.us-west-1.amazonaws.com,~s3-object-lambda.us-west-1.amazonaws.com,~s3-website.us-west-1.amazonaws.com,~s3.dualstack.us-west-2.amazonaws.com,~s3-accesspoint.dualstack.us-west-2.amazonaws.com,~s3-accesspoint-fips.dualstack.us-west-2.amazonaws.com,~s3-fips.dualstack.us-west-2.amazonaws.com,~s3-website.dualstack.us-west-2.amazonaws.com,~s3.us-west-2.amazonaws.com,~s3-accesspoint.us-west-2.amazonaws.com,~s3-accesspoint-fips.us-west-2.amazonaws.com,~s3-deprecated.us-west-2.amazonaws.com,~s3-fips.us-west-2.amazonaws.com,~s3-object-lambda.us-west-2.amazonaws.com,~s3-website.us-west-2.amazonaws.com,~labeling.ap-northeast-1.sagemaker.aws,~labeling.ap-northeast-2.sagemaker.aws,~labeling.ap-south-1.sagemaker.aws,~labeling.ap-southeast-1.sagemaker.aws,~labeling.ap-southeast-2.sagemaker.aws,~labeling.ca-central-1.sagemaker.aws,~labeling.eu-central-1.sagemaker.aws,~labeling.eu-west-1.sagemaker.aws,~labeling.eu-west-2.sagemaker.aws,~labeling.us-east-1.sagemaker.aws,~labeling.us-east-2.sagemaker.aws,~labeling.us-west-2.sagemaker.aws,~notebook.af-south-1.sagemaker.aws,~notebook.ap-east-1.sagemaker.aws,~notebook.ap-northeast-1.sagemaker.aws,~notebook.ap-northeast-2.sagemaker.aws,~notebook.ap-northeast-3.sagemaker.aws,~notebook.ap-south-1.sagemaker.aws,~notebook.ap-south-2.sagemaker.aws,~notebook.ap-southeast-1.sagemaker.aws,~notebook.ap-southeast-2.sagemaker.aws,~notebook.ap-southeast-3.sagemaker.aws,~notebook.ap-southeast-4.sagemaker.aws,~notebook.ca-central-1.sagemaker.aws,~notebook-fips.ca-central-1.sagemaker.aws,~notebook.ca-west-1.sagemaker.aws,~notebook-fips.ca-west-1.sagemaker.aws,~notebook.eu-central-1.sagemaker.aws,~notebook.eu-central-2.sagemaker.aws,~notebook.eu-north-1.sagemaker.aws,~notebook.eu-south-1.sagemaker.aws,~notebook.eu-south-2.sagemaker.aws,~notebook.eu-west-1.sagemaker.aws,~notebook.eu-west-2.sagemaker.aws,~notebook.eu-west-3.sagemaker.aws,~notebook.il-central-1.sagemaker.aws,~notebook.me-central-1.sagemaker.aws,~notebook.me-south-1.sagemaker.aws,~notebook.sa-east-1.sagemaker.aws,~notebook.us-east-1.sagemaker.aws,~notebook-fips.us-east-1.sagemaker.aws,~notebook.us-east-2.sagemaker.aws,~notebook-fips.us-east-2.sagemaker.aws,~notebook.us-gov-east-1.sagemaker.aws,~notebook-fips.us-gov-east-1.sagemaker.aws,~notebook.us-gov-west-1.sagemaker.aws,~notebook-fips.us-gov-west-1.sagemaker.aws,~notebook.us-west-1.sagemaker.aws,~notebook-fips.us-west-1.sagemaker.aws,~notebook.us-west-2.sagemaker.aws,~notebook-fips.us-west-2.sagemaker.aws,~notebook.cn-north-1.sagemaker.com.cn,~notebook.cn-northwest-1.sagemaker.com.cn,~studio.af-south-1.sagemaker.aws,~studio.ap-east-1.sagemaker.aws,~studio.ap-northeast-1.sagemaker.aws,~studio.ap-northeast-2.sagemaker.aws,~studio.ap-northeast-3.sagemaker.aws,~studio.ap-south-1.sagemaker.aws,~studio.ap-southeast-1.sagemaker.aws,~studio.ap-southeast-2.sagemaker.aws,~studio.ap-southeast-3.sagemaker.aws,~studio.ca-central-1.sagemaker.aws,~studio.eu-central-1.sagemaker.aws,~studio.eu-central-2.sagemaker.aws,~studio.eu-north-1.sagemaker.aws,~studio.eu-south-1.sagemaker.aws,~studio.eu-south-2.sagemaker.aws,~studio.eu-west-1.sagemaker.aws,~studio.eu-west-2.sagemaker.aws,~studio.eu-west-3.sagemaker.aws,~studio.il-central-1.sagemaker.aws,~studio.me-central-1.sagemaker.aws,~studio.me-south-1.sagemaker.aws,~studio.sa-east-1.sagemaker.aws,~studio.us-east-1.sagemaker.aws,~studio.us-east-2.sagemaker.aws,~studio.us-gov-east-1.sagemaker.aws,~studio-fips.us-gov-east-1.sagemaker.aws,~studio.us-gov-west-1.sagemaker.aws,~studio-fips.us-gov-west-1.sagemaker.aws,~studio.us-west-1.sagemaker.aws,~studio.us-west-2.sagemaker.aws,~studio.cn-north-1.sagemaker.com.cn,~studio.cn-northwest-1.sagemaker.com.cn,~*.experiments.sagemaker.aws,~analytics-gateway.ap-northeast-1.amazonaws.com,~analytics-gateway.ap-northeast-2.amazonaws.com,~analytics-gateway.ap-south-1.amazonaws.com,~analytics-gateway.ap-southeast-1.amazonaws.com,~analytics-gateway.ap-southeast-2.amazonaws.com,~analytics-gateway.eu-central-1.amazonaws.com,~analytics-gateway.eu-west-1.amazonaws.com,~analytics-gateway.us-east-1.amazonaws.com,~analytics-gateway.us-east-2.amazonaws.com,~analytics-gateway.us-west-2.amazonaws.com,~amplifyapp.com,~*.awsapprunner.com,~webview-assets.aws-cloud9.af-south-1.amazonaws.com,~vfs.cloud9.af-south-1.amazonaws.com,~webview-assets.cloud9.af-south-1.amazonaws.com,~webview-assets.aws-cloud9.ap-east-1.amazonaws.com,~vfs.cloud9.ap-east-1.amazonaws.com,~webview-assets.cloud9.ap-east-1.amazonaws.com,~webview-assets.aws-cloud9.ap-northeast-1.amazonaws.com,~vfs.cloud9.ap-northeast-1.amazonaws.com,~webview-assets.cloud9.ap-northeast-1.amazonaws.com,~webview-assets.aws-cloud9.ap-northeast-2.amazonaws.com,~vfs.cloud9.ap-northeast-2.amazonaws.com,~webview-assets.cloud9.ap-northeast-2.amazonaws.com,~webview-assets.aws-cloud9.ap-northeast-3.amazonaws.com,~vfs.cloud9.ap-northeast-3.amazonaws.com,~webview-assets.cloud9.ap-northeast-3.amazonaws.com,~webview-assets.aws-cloud9.ap-south-1.amazonaws.com,~vfs.cloud9.ap-south-1.amazonaws.com,~webview-assets.cloud9.ap-south-1.amazonaws.com,~webview-assets.aws-cloud9.ap-southeast-1.amazonaws.com,~vfs.cloud9.ap-southeast-1.amazonaws.com,~webview-assets.cloud9.ap-southeast-1.amazonaws.com,~webview-assets.aws-cloud9.ap-southeast-2.amazonaws.com,~vfs.cloud9.ap-southeast-2.amazonaws.com,~webview-assets.cloud9.ap-southeast-2.amazonaws.com,~webview-assets.aws-cloud9.ca-central-1.amazonaws.com,~vfs.cloud9.ca-central-1.amazonaws.com,~webview-assets.cloud9.ca-central-1.amazonaws.com,~webview-assets.aws-cloud9.eu-central-1.amazonaws.com,~vfs.cloud9.eu-central-1.amazonaws.com,~webview-assets.cloud9.eu-central-1.amazonaws.com,~webview-assets.aws-cloud9.eu-north-1.amazonaws.com,~vfs.cloud9.eu-north-1.amazonaws.com,~webview-assets.cloud9.eu-north-1.amazonaws.com,~webview-assets.aws-cloud9.eu-south-1.amazonaws.com,~vfs.cloud9.eu-south-1.amazonaws.com,~webview-assets.cloud9.eu-south-1.amazonaws.com,~webview-assets.aws-cloud9.eu-west-1.amazonaws.com,~vfs.cloud9.eu-west-1.amazonaws.com,~webview-assets.cloud9.eu-west-1.amazonaws.com,~webview-assets.aws-cloud9.eu-west-2.amazonaws.com,~vfs.cloud9.eu-west-2.amazonaws.com,~webview-assets.cloud9.eu-west-2.amazonaws.com,~webview-assets.aws-cloud9.eu-west-3.amazonaws.com,~vfs.cloud9.eu-west-3.amazonaws.com,~webview-assets.cloud9.eu-west-3.amazonaws.com,~webview-assets.aws-cloud9.il-central-1.amazonaws.com,~vfs.cloud9.il-central-1.amazonaws.com,~webview-assets.aws-cloud9.me-south-1.amazonaws.com,~vfs.cloud9.me-south-1.amazonaws.com,~webview-assets.cloud9.me-south-1.amazonaws.com,~webview-assets.aws-cloud9.sa-east-1.amazonaws.com,~vfs.cloud9.sa-east-1.amazonaws.com,~webview-assets.cloud9.sa-east-1.amazonaws.com,~webview-assets.aws-cloud9.us-east-1.amazonaws.com,~vfs.cloud9.us-east-1.amazonaws.com,~webview-assets.cloud9.us-east-1.amazonaws.com,~webview-assets.aws-cloud9.us-east-2.amazonaws.com,~vfs.cloud9.us-east-2.amazonaws.com,~webview-assets.cloud9.us-east-2.amazonaws.com,~webview-assets.aws-cloud9.us-west-1.amazonaws.com,~vfs.cloud9.us-west-1.amazonaws.com,~webview-assets.cloud9.us-west-1.amazonaws.com,~webview-assets.aws-cloud9.us-west-2.amazonaws.com,~vfs.cloud9.us-west-2.amazonaws.com,~webview-assets.cloud9.us-west-2.amazonaws.com,~awsapps.com,~cn-north-1.eb.amazonaws.com.cn,~cn-northwest-1.eb.amazonaws.com.cn,~elasticbeanstalk.com,~af-south-1.elasticbeanstalk.com,~ap-east-1.elasticbeanstalk.com,~ap-northeast-1.elasticbeanstalk.com,~ap-northeast-2.elasticbeanstalk.com,~ap-northeast-3.elasticbeanstalk.com,~ap-south-1.elasticbeanstalk.com,~ap-south-2.elasticbeanstalk.com,~ap-southeast-1.elasticbeanstalk.com,~ap-southeast-2.elasticbeanstalk.com,~ap-southeast-3.elasticbeanstalk.com,~ap-southeast-4.elasticbeanstalk.com,~ap-southeast-5.elasticbeanstalk.com,~ap-southeast-6.elasticbeanstalk.com,~ap-southeast-7.elasticbeanstalk.com,~ca-central-1.elasticbeanstalk.com,~ca-west-1.elasticbeanstalk.com,~eu-central-1.elasticbeanstalk.com,~eu-central-2.elasticbeanstalk.com,~eu-north-1.elasticbeanstalk.com,~eu-south-1.elasticbeanstalk.com,~eu-south-2.elasticbeanstalk.com,~eu-west-1.elasticbeanstalk.com,~eu-west-2.elasticbeanstalk.com,~eu-west-3.elasticbeanstalk.com,~il-central-1.elasticbeanstalk.com,~me-central-1.elasticbeanstalk.com,~me-south-1.elasticbeanstalk.com,~sa-east-1.elasticbeanstalk.com,~us-east-1.elasticbeanstalk.com,~us-east-2.elasticbeanstalk.com,~us-gov-east-1.elasticbeanstalk.com,~us-gov-west-1.elasticbeanstalk.com,~us-west-1.elasticbeanstalk.com,~us-west-2.elasticbeanstalk.com,~*.elb.amazonaws.com.cn,~*.elb.amazonaws.com,~awsglobalaccelerator.com,~lambda-url.af-south-1.on.aws,~lambda-url.ap-east-1.on.aws,~lambda-url.ap-northeast-1.on.aws,~lambda-url.ap-northeast-2.on.aws,~lambda-url.ap-northeast-3.on.aws,~lambda-url.ap-south-1.on.aws,~lambda-url.ap-southeast-1.on.aws,~lambda-url.ap-southeast-2.on.aws,~lambda-url.ap-southeast-3.on.aws,~lambda-url.ca-central-1.on.aws,~lambda-url.eu-central-1.on.aws,~lambda-url.eu-north-1.on.aws,~lambda-url.eu-south-1.on.aws,~lambda-url.eu-west-1.on.aws,~lambda-url.eu-west-2.on.aws,~lambda-url.eu-west-3.on.aws,~lambda-url.me-south-1.on.aws,~lambda-url.sa-east-1.on.aws,~lambda-url.us-east-1.on.aws,~lambda-url.us-east-2.on.aws,~lambda-url.us-west-1.on.aws,~lambda-url.us-west-2.on.aws,~*.private.repost.aws,~transfer-webapp.af-south-1.on.aws,~transfer-webapp.ap-east-1.on.aws,~transfer-webapp.ap-east-2.on.aws,~transfer-webapp.ap-northeast-1.on.aws,~transfer-webapp.ap-northeast-2.on.aws,~transfer-webapp.ap-northeast-3.on.aws,~transfer-webapp.ap-south-1.on.aws,~transfer-webapp.ap-south-2.on.aws,~transfer-webapp.ap-southeast-1.on.aws,~transfer-webapp.ap-southeast-2.on.aws,~transfer-webapp.ap-southeast-3.on.aws,~transfer-webapp.ap-southeast-4.on.aws,~transfer-webapp.ap-southeast-5.on.aws,~transfer-webapp.ap-southeast-6.on.aws,~transfer-webapp.ap-southeast-7.on.aws,~transfer-webapp.ca-central-1.on.aws,~transfer-webapp.ca-west-1.on.aws,~transfer-webapp.eu-central-1.on.aws,~transfer-webapp.eu-central-2.on.aws,~transfer-webapp.eu-north-1.on.aws,~transfer-webapp.eu-south-1.on.aws,~transfer-webapp.eu-south-2.on.aws,~transfer-webapp.eu-west-1.on.aws,~transfer-webapp.eu-west-2.on.aws,~transfer-webapp.eu-west-3.on.aws,~transfer-webapp.il-central-1.on.aws,~transfer-webapp.me-central-1.on.aws,~transfer-webapp.me-south-1.on.aws,~transfer-webapp.mx-central-1.on.aws,~transfer-webapp.sa-east-1.on.aws,~transfer-webapp.us-east-1.on.aws,~transfer-webapp.us-east-2.on.aws,~transfer-webapp.us-gov-east-1.on.aws,~transfer-webapp-fips.us-gov-east-1.on.aws,~transfer-webapp.us-gov-west-1.on.aws,~transfer-webapp-fips.us-gov-west-1.on.aws,~transfer-webapp.us-west-1.on.aws,~transfer-webapp.us-west-2.on.aws,~transfer-webapp.cn-north-1.on.amazonwebservices.com.cn,~transfer-webapp.cn-northwest-1.on.amazonwebservices.com.cn,~transfer-webapp.eusc-de-east-1.on.amazonwebservices.eu,~eero.online,~eero-stage.online,~app.amba.host,~cdn.amba.host,~fn.amba.host,~go.amba.host,~opentunnel.xyz,~antagonist.cloud,~claude.app,~claudeusercontent.com,~frame.claudeusercontent.com,~apigee.io,~panel.dev,~apps.devs.ai,~siiites.com,~int.apple,~*.cloud.int.apple,~*.r.cloud.int.apple,~*.ap-north-1.r.cloud.int.apple,~*.ap-south-1.r.cloud.int.apple,~*.ap-south-2.r.cloud.int.apple,~*.eu-central-1.r.cloud.int.apple,~*.eu-north-1.r.cloud.int.apple,~*.us-central-1.r.cloud.int.apple,~*.us-central-2.r.cloud.int.apple,~*.us-east-1.r.cloud.int.apple,~*.us-east-2.r.cloud.int.apple,~*.us-west-1.r.cloud.int.apple,~*.us-west-2.r.cloud.int.apple,~*.us-west-3.r.cloud.int.apple,~applippli.site,~appspacehosted.com,~appspaceusercontent.com,~appudo.net,~appwrite.global,~appwrite.network,~*.appwrite.run,~on-aptible.com,~f5.si,~artifen.site,~arvanedge.ir,~user.aseinet.ne.jp,~gv.vc,~d.gv.vc,~user.party.eus,~sites.aspirethemes.com,~pimienta.org,~poivron.org,~potager.org,~sweetpepper.org,~myasustor.com,~*.atlassian-3p.com,~*.shared.atlassian-3p.com,~*.atlassian-3p-us-gov-mod.com,~*.shared.atlassian-3p-us-gov-mod.com,~*.atlassian-isolated-3p.com,~*.shared.atlassian-isolated-3p.com,~cdn.prod.atlassian-dev.net,~space.fast,~view.fast,~deed.page,~myfritz.link,~myfritz.net,~*.awdev.ca,~*.advisor.ws,~ecommerce-shop.pl,~b-data.io,~balena-devices.com,~base.ec,~official.ec,~buyshop.jp,~fashionstore.jp,~handcrafted.jp,~kawaiishop.jp,~supersale.jp,~theshop.jp,~shopselect.net,~base.shop,~beagleboard.io,~bearblog.dev,~bearly.sh,~*.beget.app,~*.begetcdn.cloud,~pages.gay,~bigscoots-staging.com,~bnr.la,~bitbucket.io,~ship.place,~blackbaudcdn.net,~blacktops.app,~blacktops.page,~of.je,~prod.page,~square.site,~bluebite.io,~bonto.page,~boomla.net,~boutir.com,~boxfuse.io,~square7.ch,~bplaced.com,~bplaced.de,~square7.de,~bplaced.net,~square7.net,~brainerce.app,~brave.app,~*.s.brave.app,~brave.dev,~*.s.brave.dev,~brave.io,~*.s.brave.io,~shop.brendly.ba,~shop.brendly.hr,~shop.brendly.rs,~browsersafetymark.io,~radio.am,~radio.fm,~cdn.bubble.io,~bubbleapps.io,~manus.space,~*.bwcloud-os-instance.de,~cafjs.com,~canva-apps.cn,~canva-code.cn,~my.canvasite.cn,~khsj.cn,~canva-apps.com,~canva-hosted-embed.com,~canvacode.com,~rice-labs.com,~canva.link,~canva.run,~my.canva.site,~drr.ac,~uwu.ai,~carrd.co,~crd.co,~ju.mp,~api.gov.uk,~cdn77-storage.com,~rsc.contentproxy9.cz,~r.cdn77.net,~cdn77-ssl.net,~c.cdn77.org,~rsc.cdn77.org,~ssl.origin.cdn77-secure.org,~ceero.site,~za.bz,~br.com,~cn.com,~de.com,~eu.com,~jpn.com,~mex.com,~ru.com,~sa.com,~uk.com,~us.com,~za.com,~com.de,~gb.net,~hu.net,~jp.net,~se.net,~uk.net,~ae.org,~com.se,~cx.ua,~discourse.diy,~discourse.group,~discourse.team,~clerk.app,~clerkstage.app,~*.lcl.dev,~*.lclstage.dev,~*.stg.dev,~*.stgstage.dev,~cleverapps.cc,~*.services.clever-cloud.com,~cleverapps.io,~cleverapps.tech,~clickrising.net,~cloudns.asia,~cloudns.be,~cloud-ip.biz,~cloudns.biz,~cloud-ip.cc,~cloudns.cc,~cloudns.ch,~cloudns.cl,~cloudns.club,~abrdns.com,~dnsabr.com,~ip-ddns.com,~cloudns.cx,~cloudns.eu,~cloudns.in,~cloudns.info,~ddns-ip.net,~dns-cloud.net,~dns-dynamic.net,~cloudns.nz,~cloudns.org,~ip-dynamic.org,~cloudns.ph,~cloudns.pro,~cloudns.pw,~cloudns.us,~c66.me,~cloud66.ws,~jdevcloud.com,~wpdevcloud.com,~cloudaccess.host,~freesite.host,~cloudaccess.net,~cloudbeesusercontent.io,~*.cloudera.site,~cloudflare.app,~cf-ipfs.com,~cloudflare-ipfs.com,~trycloudflare.com,~pages.dev,~r2.dev,~workers.dev,~cloudflare.net,~cdn.cloudflare.net,~cdn.cloudflareanycast.net,~cdn.cloudflarecn.net,~cdn.cloudflareglobal.net,~cust.cloudscale.ch,~objects.lpg.cloudscale.ch,~objects.rma.cloudscale.ch,~lpg.objectstorage.ch,~rma.objectstorage.ch,~cloudzyro.app,~wnext.app,~cnpy.gdn,~*.otap.co,~co.ca,~co.com,~sch.ac,~dev.cv,~store.cv,~codeberg.page,~codepen.app,~codepen.dev,~csb.app,~preview.csb.app,~co.nl,~co.no,~*.devinapps.com,~webhosting.be,~site.webhosting.be,~prvw.eu,~hosting-cluster.nl,~site.hosting-cluster.nl,~ctfcloud.net,~prod.enter.pro,~convex.app,~convex.cloud,~eu-west-1.convex.cloud,~us-east-1.convex.cloud,~convex.site,~eu-west-1.convex.site,~us-east-1.convex.site,~ac.ru,~edu.ru,~gov.ru,~int.ru,~mil.ru,~corespeed.app,~dyn.cosidns.de,~dnsupdater.de,~dynamisches-dns.de,~internet-dns.de,~l-o-g-i-n.de,~dynamic-dns.info,~feste-ip.net,~knx-server.net,~static-access.net,~craft.me,~realm.cz,~crbts.app,~cfolks.pl,~cyon.link,~cyon.site,~biz.dk,~co.dk,~firm.dk,~reg.dk,~store.dk,~dyndns.dappnode.io,~builtwithdark.com,~darklang.io,~aws.databricksapps.com,~*.azure.databricksapps.com,~gcp.databricksapps.com,~aws-gov.databricksapps.us,~demo.datadetect.com,~instance.datadetect.com,~edgestack.me,~dattolocal.com,~dattorelay.com,~dattoweb.com,~mydatto.com,~dattolocal.net,~mydatto.net,~ddns.ge,~ddnss.de,~dyn.ddnss.de,~dyndns.ddnss.de,~dyn-ip24.de,~dyndns1.de,~home-webserver.de,~dyn.home-webserver.de,~myhome-server.de,~ddnss.org,~debian.net,~deepdynamic.space,~definima.io,~definima.net,~deno.dev,~deno-staging.dev,~deno.net,~sandbox.deno.net,~deployagent.com,~piebox.site,~deployagent.space,~dedyn.io,~deuxfleurs.eu,~deuxfleurs.page,~*.at.ply.gg,~d6.ply.gg,~joinmc.link,~playit.plus,~*.at.playit.plus,~with.playit.plus,~icp0.io,~*.raw.icp0.io,~icp1.io,~*.raw.icp1.io,~opencloud.me,~*.icp.net,~caffeine.site,~caffeine.xyz,~mybox.company,~intouch.email,~mybox.me,~mybox.page,~dfirma.pl,~dkonto.pl,~you2.pl,~digicompute.dev,~ondigitalocean.app,~*.digitaloceanspaces.com,~qzz.io,~us.kg,~xx.kg,~dpdns.org,~discordsays.com,~discordsez.com,~jozi.biz,~ccwu.cc,~cc.cd,~us.ci,~de5.net,~dnshome.at,~resolve.bar,~ddns.berlin,~dnshome.cloud,~ddnssec.de,~dnshome.de,~dyndnssec.de,~heimdns.de,~srvdns.de,~dnshome.eu,~dnshome.it,~dyn.now,~heimdns.online,~ddns.wtf,~docsflowy.site,~online.th,~shop.th,~co.scot,~me.scot,~org.scot,~draftbit.dev,~draftbit.page,~drayddns.com,~shoparena.pl,~dreamhosters.com,~durumis.com,~duckdns.org,~dy.fi,~tunk.org,~dyn.ninja,~dyndns.biz,~for-better.biz,~for-more.biz,~for-some.biz,~for-the.biz,~selfip.biz,~webhop.biz,~ftpaccess.cc,~game-server.cc,~myphotos.cc,~scrapping.cc,~blogdns.com,~cechire.com,~dnsalias.com,~dnsdojo.com,~doesntexist.com,~dontexist.com,~doomdns.com,~dyn-o-saur.com,~dynalias.com,~dyndns-at-home.com,~dyndns-at-work.com,~dyndns-blog.com,~dyndns-free.com,~dyndns-home.com,~dyndns-ip.com,~dyndns-mail.com,~dyndns-office.com,~dyndns-pics.com,~dyndns-remote.com,~dyndns-server.com,~dyndns-web.com,~dyndns-wiki.com,~dyndns-work.com,~est-a-la-maison.com,~est-a-la-masion.com,~est-le-patron.com,~est-mon-blogueur.com,~from-ak.com,~from-al.com,~from-ar.com,~from-ca.com,~from-ct.com,~from-dc.com,~from-de.com,~from-fl.com,~from-ga.com,~from-hi.com,~from-ia.com,~from-id.com,~from-il.com,~from-in.com,~from-ks.com,~from-ky.com,~from-ma.com,~from-md.com,~from-mi.com,~from-mn.com,~from-mo.com,~from-ms.com,~from-mt.com,~from-nc.com,~from-nd.com,~from-ne.com,~from-nh.com,~from-nj.com,~from-nm.com,~from-nv.com,~from-oh.com,~from-ok.com,~from-or.com,~from-pa.com,~from-pr.com,~from-ri.com,~from-sc.com,~from-sd.com,~from-tn.com,~from-tx.com,~from-ut.com,~from-va.com,~from-vt.com,~from-wa.com,~from-wi.com,~from-wv.com,~from-wy.com,~getmyip.com,~gotdns.com,~hobby-site.com,~homelinux.com,~homeunix.com,~iamallama.com,~is-a-anarchist.com,~is-a-blogger.com,~is-a-bookkeeper.com,~is-a-bulls-fan.com,~is-a-caterer.com,~is-a-chef.com,~is-a-conservative.com,~is-a-cpa.com,~is-a-cubicle-slave.com,~is-a-democrat.com,~is-a-designer.com,~is-a-doctor.com,~is-a-financialadvisor.com,~is-a-geek.com,~is-a-green.com,~is-a-guru.com,~is-a-hard-worker.com,~is-a-hunter.com,~is-a-landscaper.com,~is-a-lawyer.com,~is-a-liberal.com,~is-a-libertarian.com,~is-a-llama.com,~is-a-musician.com,~is-a-nascarfan.com,~is-a-nurse.com,~is-a-painter.com,~is-a-personaltrainer.com,~is-a-photographer.com,~is-a-player.com,~is-a-republican.com,~is-a-rockstar.com,~is-a-socialist.com,~is-a-student.com,~is-a-teacher.com,~is-a-techie.com,~is-a-therapist.com,~is-an-accountant.com,~is-an-actor.com,~is-an-actress.com,~is-an-anarchist.com,~is-an-artist.com,~is-an-engineer.com,~is-an-entertainer.com,~is-certified.com,~is-gone.com,~is-into-anime.com,~is-into-cars.com,~is-into-cartoons.com,~is-into-games.com,~is-leet.com,~is-not-certified.com,~is-slick.com,~is-uberleet.com,~is-with-theband.com,~isa-geek.com,~isa-hockeynut.com,~issmarterthanyou.com,~likes-pie.com,~likescandy.com,~neat-url.com,~saves-the-whales.com,~selfip.com,~sells-for-less.com,~sells-for-u.com,~servebbs.com,~simple-url.com,~space-to-rent.com,~teaches-yoga.com,~writesthisblog.com,~ath.cx,~fuettertdasnetz.de,~isteingeek.de,~istmein.de,~lebtimnetz.de,~leitungsen.de,~traeumtgerade.de,~barrel-of-knowledge.info,~barrell-of-knowledge.info,~dyndns.info,~for-our.info,~groks-the.info,~groks-this.info,~here-for-more.info,~knowsitall.info,~selfip.info,~webhop.info,~forgot.her.name,~forgot.his.name,~at-band-camp.net,~blogdns.net,~broke-it.net,~buyshouses.net,~dnsalias.net,~dnsdojo.net,~does-it.net,~dontexist.net,~dynalias.net,~dynathome.net,~endofinternet.net,~from-az.net,~from-co.net,~from-la.net,~from-ny.net,~gets-it.net,~ham-radio-op.net,~homeftp.net,~homeip.net,~homelinux.net,~homeunix.net,~in-the-band.net,~is-a-chef.net,~is-a-geek.net,~isa-geek.net,~kicks-ass.net,~office-on-the.net,~podzone.net,~scrapper-site.net,~selfip.net,~sells-it.net,~servebbs.net,~serveftp.net,~thruhere.net,~webhop.net,~merseine.nu,~mine.nu,~shacknet.nu,~blogdns.org,~blogsite.org,~boldlygoingnowhere.org,~dnsalias.org,~dnsdojo.org,~doesntexist.org,~dontexist.org,~doomdns.org,~dvrdns.org,~dynalias.org,~dyndns.org,~go.dyndns.org,~home.dyndns.org,~endofinternet.org,~endoftheinternet.org,~from-me.org,~game-host.org,~gotdns.org,~hobby-site.org,~homedns.org,~homeftp.org,~homelinux.org,~homeunix.org,~is-a-bruinsfan.org,~is-a-candidate.org,~is-a-celticsfan.org,~is-a-chef.org,~is-a-geek.org,~is-a-knight.org,~is-a-linux-user.org,~is-a-patsfan.org,~is-a-soxfan.org,~is-found.org,~is-lost.org,~is-saved.org,~is-very-bad.org,~is-very-evil.org,~is-very-good.org,~is-very-nice.org,~is-very-sweet.org,~isa-geek.org,~kicks-ass.org,~misconfused.org,~podzone.org,~readmyblog.org,~selfip.org,~sellsyourhome.org,~servebbs.org,~serveftp.org,~servegame.org,~stuff-4-sale.org,~webhop.org,~better-than.tv,~dyndns.tv,~on-the-web.tv,~worse-than.tv,~is-by.us,~land-4-sale.us,~stuff-4-sale.us,~dyndns.ws,~mypets.ws,~1cooldns.com,~bumbleshrimp.com,~ddnsfree.com,~ddnsgeek.com,~ddnsguru.com,~dynuddns.com,~dynuhosting.com,~giize.com,~gleeze.com,~kozow.com,~loseyourip.com,~ooguy.com,~pivohosting.com,~theworkpc.com,~wiredbladehosting.com,~casacam.net,~dynu.net,~dynuddns.net,~mysynology.net,~opik.net,~spryt.net,~accesscam.org,~camdvr.org,~freeddns.org,~mywire.org,~roxa.org,~webredirect.org,~myddns.rocks,~dns.army,~v6.army,~dns.navy,~v6.navy,~dynv6.net,~v6.rocks,~e4.cz,~easypanel.app,~easypanel.host,~*.ewp.live,~twmail.cc,~twmail.net,~twmail.org,~mymailer.com.tw,~url.tw,~ipdisk.co.kr,~iptime.org,~at.emf.camp,~rt.ht,~elementor.cloud,~elementor.cool,~elf.site,~emergent.cloud,~preview.emergentagent.com,~emergent.host,~mytuleap.com,~tuleap-partners.com,~encr.app,~frontend.encr.app,~encoreapi.com,~lp.dev,~api.lp.dev,~objects.lp.dev,~eu.encoway.cloud,~entrypages.net,~eu.org,~al.eu.org,~asso.eu.org,~at.eu.org,~au.eu.org,~be.eu.org,~bg.eu.org,~ca.eu.org,~cd.eu.org,~ch.eu.org,~cn.eu.org,~cy.eu.org,~cz.eu.org,~de.eu.org,~dk.eu.org,~edu.eu.org,~ee.eu.org,~es.eu.org,~fi.eu.org,~fr.eu.org,~gr.eu.org,~hr.eu.org,~hu.eu.org,~ie.eu.org,~il.eu.org,~in.eu.org,~int.eu.org,~is.eu.org,~it.eu.org,~jp.eu.org,~kr.eu.org,~lt.eu.org,~lu.eu.org,~lv.eu.org,~me.eu.org,~mk.eu.org,~mt.eu.org,~my.eu.org,~net.eu.org,~ng.eu.org,~nl.eu.org,~no.eu.org,~nz.eu.org,~pl.eu.org,~pt.eu.org,~ro.eu.org,~ru.eu.org,~se.eu.org,~si.eu.org,~sk.eu.org,~tr.eu.org,~uk.eu.org,~us.eu.org,~eurodir.ru,~eu-1.evennode.com,~eu-2.evennode.com,~eu-3.evennode.com,~eu-4.evennode.com,~us-1.evennode.com,~us-2.evennode.com,~us-3.evennode.com,~us-4.evennode.com,~relay.evervault.app,~relay.evervault.dev,~exe.xyz,~expo.app,~on.expo.app,~staging.expo.app,~on.staging.expo.app,~faable.link,~fspages.org,~ru.net,~adygeya.ru,~bashkiria.ru,~bir.ru,~cbg.ru,~com.ru,~dagestan.ru,~grozny.ru,~kalmykia.ru,~kustanai.ru,~marine.ru,~mordovia.ru,~msk.ru,~mytis.ru,~nalchik.ru,~nov.ru,~pyatigorsk.ru,~spb.ru,~vladikavkaz.ru,~vladimir.ru,~abkhazia.su,~adygeya.su,~aktyubinsk.su,~arkhangelsk.su,~armenia.su,~ashgabad.su,~azerbaijan.su,~balashov.su,~bashkiria.su,~bryansk.su,~bukhara.su,~chimkent.su,~dagestan.su,~east-kazakhstan.su,~exnet.su,~georgia.su,~grozny.su,~ivanovo.su,~jambyl.su,~kalmykia.su,~kaluga.su,~karacol.su,~karaganda.su,~karelia.su,~khakassia.su,~krasnodar.su,~kurgan.su,~kustanai.su,~lenug.su,~mangyshlak.su,~mordovia.su,~msk.su,~murmansk.su,~nalchik.su,~navoi.su,~north-kazakhstan.su,~nov.su,~obninsk.su,~penza.su,~pokrovsk.su,~sochi.su,~spb.su,~tashkent.su,~termez.su,~togliatti.su,~troitsk.su,~tselinograd.su,~tula.su,~tuva.su,~vladikavkaz.su,~vladimir.su,~vologda.su,~channelsdvr.net,~u.channelsdvr.net,~edgecompute.app,~fastly-edge.com,~fastly-terrarium.com,~freetls.fastly.net,~map.fastly.net,~a.prod.fastly.net,~global.prod.fastly.net,~a.ssl.fastly.net,~b.ssl.fastly.net,~global.ssl.fastly.net,~fastlylb.net,~map.fastlylb.net,~*.user.fm,~fastvps-server.com,~fastvps.host,~myfast.host,~fastvps.site,~myfast.space,~conn.uk,~copro.uk,~hosp.uk,~fedorainfracloud.org,~fedorapeople.org,~cloud.fedoraproject.org,~app.os.fedoraproject.org,~app.os.stg.fedoraproject.org,~mydobiss.com,~ferrite.run,~fh-muenster.io,~payload.dev,~figma.site,~figma-gov.site,~preview.site,~filegear.me,~hosted-by-files.com,~firebaseapp.com,~fldrv.com,~on-fleek.app,~flutterflow.app,~sprites.app,~fly.dev,~flypod.page,~e2b.app,~framer.ai,~framer.app,~frmr.app,~framercanvas.com,~framersandbox.com,~framer.media,~framer.photos,~framer.website,~framer.wiki,~*.0e.vc,~freebox-os.com,~freeboxos.com,~fbx-os.fr,~fbxos.fr,~freebox-os.fr,~freeboxos.fr,~freedesktop.org,~pvf.cc,~kz.ci,~xyz.ci,~freemyip.com,~freshasite.com,~*.frusky.de,~wien.funkfeuer.at,~fusebase.site,~daemon.asia,~dix.asia,~mydns.bz,~0am.jp,~0g0.jp,~0j0.jp,~0t0.jp,~mydns.jp,~pgw.jp,~wjg.jp,~keyword-on.net,~live-on.net,~server-on.net,~mydns.tw,~mydns.vc,~*.futurecms.at,~*.ex.futurecms.at,~*.in.futurecms.at,~futurehosting.at,~futuremailing.at,~*.ex.ortsinfo.at,~*.kunden.ortsinfo.at,~*.statics.cloud,~gadget.app,~gadget.host,~fastedge.app,~gcorecdn.com,~campaign.gov.uk,~service.gov.uk,~independent-commission.uk,~independent-inquest.uk,~independent-inquiry.uk,~independent-panel.uk,~independent-review.uk,~public-inquiry.uk,~royal-commission.uk,~gehirn.ne.jp,~usercontent.jp,~gentapps.com,~gentlentapis.com,~cdn-edges.net,~gsj.bz,~ginta.page,~gitbook.io,~github.app,~githubusercontent.com,~githubpreview.dev,~github.io,~gitlab.io,~gitpage.si,~glideos.app,~nog.community,~co.ro,~shop.ro,~lolipop.io,~angry.jp,~babyblue.jp,~babymilk.jp,~backdrop.jp,~bambina.jp,~bitter.jp,~blush.jp,~boo.jp,~boy.jp,~boyfriend.jp,~but.jp,~candypop.jp,~capoo.jp,~catfood.jp,~cheap.jp,~chicappa.jp,~chillout.jp,~chips.jp,~chowder.jp,~chu.jp,~ciao.jp,~cocotte.jp,~coolblog.jp,~cranky.jp,~cutegirl.jp,~daa.jp,~deca.jp,~deci.jp,~digick.jp,~egoism.jp,~fakefur.jp,~fem.jp,~flier.jp,~floppy.jp,~fool.jp,~frenchkiss.jp,~girlfriend.jp,~girly.jp,~gloomy.jp,~gonna.jp,~greater.jp,~hacca.jp,~heavy.jp,~her.jp,~hiho.jp,~hippy.jp,~holy.jp,~hungry.jp,~icurus.jp,~itigo.jp,~jellybean.jp,~kikirara.jp,~kill.jp,~kilo.jp,~kuron.jp,~littlestar.jp,~lolipopmc.jp,~lolitapunk.jp,~lomo.jp,~lovepop.jp,~lovesick.jp,~main.jp,~mods.jp,~mond.jp,~mongolian.jp,~moo.jp,~namaste.jp,~nikita.jp,~nobushi.jp,~noor.jp,~oops.jp,~parallel.jp,~parasite.jp,~pecori.jp,~peewee.jp,~penne.jp,~pepper.jp,~perma.jp,~pigboat.jp,~pinoko.jp,~punyu.jp,~pupu.jp,~pussycat.jp,~pya.jp,~raindrop.jp,~readymade.jp,~sadist.jp,~schoolbus.jp,~secret.jp,~staba.jp,~stripper.jp,~sub.jp,~sunnyday.jp,~thick.jp,~tonkotsu.jp,~under.jp,~upper.jp,~velvet.jp,~verse.jp,~versus.jp,~vivian.jp,~watson.jp,~weblike.jp,~whitesnow.jp,~zombie.jp,~heteml.net,~vibehost.space,~*.airoapp.ai,~*.host.cloud,~graphic.design,~goip.de,~*.hosted.app,~*.run.app,~*.mtls.run.app,~web.app,~*.0emm.com,~appspot.com,~*.r.appspot.com,~blogspot.com,~codespot.com,~googleapis.com,~googlecode.com,~pagespeedmobilizer.com,~withgoogle.com,~withyoutube.com,~*.gateway.dev,~cloud.goog,~translate.goog,~*.usercontent.goog,~cloudfunctions.net,~cloud.run,~ai.studio,~goupile.fr,~pymnt.uk,~gov.de,~gov.nl,~grafana-dev.net,~grayjayleagues.com,~grebedoc.dev,~greybull.site,~gv.uy,~hackclub.app,~hashbang.sh,~hasura.app,~hasura-app.io,~hatenablog.com,~hatenadiary.com,~hateblo.jp,~hatenablog.jp,~hatenadiary.jp,~hatenadiary.org,~pages.it.hs-heilbronn.de,~pages-research.it.hs-heilbronn.de,~heiyu.space,~helioho.st,~heliohost.us,~hepforge.org,~onhercules.app,~*.hercules.cloud,~hercules-dev.com,~here.now,~herokuapp.com,~*.compute.herokuapp.com,~heyflow.page,~heyflow.site,~ravendb.cloud,~ravendb.community,~development.run,~ravendb.run,~hidns.cc,~hidns.co,~hidns.vip,~homesklep.pl,~*.kin.one,~*.id.pub,~*.kin.pub,~onhomemade.com,~seprox.hooc.me,~hoplix.shop,~orx.biz,~biz.ng,~co.biz.ng,~dl.biz.ng,~go.biz.ng,~lg.biz.ng,~on.biz.ng,~col.ng,~firm.ng,~gen.ng,~ltd.ng,~ngo.ng,~plc.ng,~hstgr.cloud,~hostney.app,~hostney.cloud,~hostyhosting.io,~hf.space,~static.hf.space,~hypernode.io,~iobb.net,~co.cz,~*.moonscale.io,~moonscale.net,~gr.com,~iki.fi,~ibxos.it,~iliadboxos.it,~smushcdn.com,~wphostedmail.com,~wpmucdn.com,~tempurl.host,~wpmudev.host,~dyn-berlin.de,~in-berlin.de,~in-brb.de,~in-butter.de,~in-dsl.de,~in-vpn.de,~in-dsl.net,~in-vpn.net,~in-dsl.org,~in-vpn.org,~oninferno.net,~info.cx,~infusion-ai.cloud,~ac.leg.br,~al.leg.br,~am.leg.br,~ap.leg.br,~ba.leg.br,~ce.leg.br,~df.leg.br,~es.leg.br,~go.leg.br,~ma.leg.br,~mg.leg.br,~ms.leg.br,~mt.leg.br,~pa.leg.br,~pb.leg.br,~pe.leg.br,~pi.leg.br,~pr.leg.br,~rj.leg.br,~rn.leg.br,~ro.leg.br,~rr.leg.br,~rs.leg.br,~sc.leg.br,~se.leg.br,~sp.leg.br,~to.leg.br,~pixolino.com,~na4u.ru,~botdash.app,~botdash.dev,~botdash.gg,~botdash.net,~botda.sh,~botdash.xyz,~online-server.cloud,~apps-1and1.com,~live-website.com,~webspace-host.com,~apps-1and1.net,~websitebuilder.online,~app-ionos.space,~iopsys.se,~*.inbrowser.dev,~*.dweb.link,~*.inbrowser.link,~ipifony.net,~home64.de,~ipv64.de,~ipv64.net,~iqhs.pl,~ir.md,~is-a-good.dev,~iservschule.de,~mein-iserv.de,~schuldock.de,~schulplattform.de,~schulserver.de,~test-iserv.de,~iserv.dev,~iserv.host,~ispmanager.name,~mel.cloudlets.com.au,~cloud.interhostsolutions.be,~alp1.ae.flow.ch,~appengine.flow.ch,~es-1.axarnet.cloud,~vip.jelastic.cloud,~jele.cloud,~it1.eur.aruba.jenv-aruba.cloud,~it1.jenv-aruba.cloud,~keliweb.cloud,~cs.keliweb.cloud,~oxa.cloud,~tn.oxa.cloud,~uk.oxa.cloud,~primetel.cloud,~uk.primetel.cloud,~ca.reclaim.cloud,~uk.reclaim.cloud,~us.reclaim.cloud,~ch.trendhosting.cloud,~de.trendhosting.cloud,~jele.club,~dopaas.com,~paas.hosted-by-previder.com,~rag-cloud.hosteur.com,~rag-cloud-ch.hosteur.com,~jcloud.ik-server.com,~jcloud-ver-jpc.ik-server.com,~demo.jelastic.com,~paas.massivegrid.com,~jed.wafaicloud.com,~ryd.wafaicloud.com,~j.scaleforce.com.cy,~jelastic.dogado.eu,~fi.cloudplatform.fi,~jele.host,~paas.beebyte.io,~sekd1.beebyteapp.io,~jele.io,~jc.neen.it,~jcloud.kz,~cloudjiffy.net,~fra1-de.cloudjiffy.net,~west1-us.cloudjiffy.net,~jls-sto1.elastx.net,~jls-sto2.elastx.net,~jls-sto3.elastx.net,~fr-1.paas.massivegrid.net,~lon-1.paas.massivegrid.net,~lon-2.paas.massivegrid.net,~ny-1.paas.massivegrid.net,~ny-2.paas.massivegrid.net,~sg-1.paas.massivegrid.net,~jelastic.saveincloud.net,~nordeste-idc.saveincloud.net,~j.scaleforce.net,~sdscloud.pl,~unicloud.pl,~mircloud.ru,~enscaled.sg,~jele.site,~jelastic.team,~orangecloud.tn,~j.layershift.co.uk,~phx.enscaled.us,~myjino.ru,~*.hosting.myjino.ru,~*.landing.myjino.ru,~*.spectrum.myjino.ru,~*.vps.myjino.ru,~jote.cloud,~jotelulu.cloud,~eu1-plenit.com,~la1-plenit.com,~us1-plenit.com,~webadorsite.com,~jouwweb.site,~js.org,~elastic.k2.cloud,~lb.ru-msk.k2.cloud,~s3.ru-msk.k2.cloud,~website.ru-msk.k2.cloud,~lb.ru-spb.k2.cloud,~s3.ru-spb.k2.cloud,~website.ru-spb.k2.cloud,~s3.k2.cloud,~website.k2.cloud,~kaas.gg,~khplay.nl,~kapsi.fi,~kgdrop.com,~kdns.fr,~ezproxy.kuleuven.be,~kuleuven.cloud,~keenetic.io,~keenetic.link,~keenetic.name,~keenetic.pro,~ae.kg,~keymachine.de,~kiloapps.ai,~kiloapps.io,~kinghost.net,~uni5.net,~kliv.site,~koobin.events,~webthings.io,~krellian.net,~co.de,~lambforge.app,~shiptoday.app,~shiptoday.build,~laravel.cloud,~on-forge.com,~on-vapor.com,~*.eth.limo,~*.eth.link,~git-repos.de,~lcube-server.de,~svn-repos.de,~leadpages.co,~lpages.co,~lpusercontent.com,~liara.run,~iran.liara.run,~libp2p.direct,~runcontainers.dev,~co.business,~co.education,~co.events,~co.financial,~co.network,~co.place,~co.technology,~linkyard-cloud.ch,~linkyard.cloud,~linkyhost.page,~members.linode.com,~*.nodebalancer.linode.com,~*.linodeobjects.com,~ip.linodeusercontent.com,~we.bs,~filegear-sg.me,~ggff.net,~*.user.localcert.dev,~localtonet.com,~*.localto.net,~lodz.pl,~pabianice.pl,~plock.pl,~sieradz.pl,~skierniewice.pl,~zgierz.pl,~loginline.app,~loginline.dev,~loginline.io,~loginline.services,~loginline.site,~lohmus.me,~*.loop32.app,~lovable.app,~auth.lovable.app,~lovableproject.com,~lovable.run,~lovable.sh,~krasnik.pl,~leczna.pl,~lubartow.pl,~lublin.pl,~poniatowa.pl,~swidnik.pl,~glug.org.uk,~lug.org.uk,~lugs.org.uk,~barsy.bg,~barsy.club,~barsycenter.com,~barsyonline.com,~barsy.de,~barsy.dev,~barsy.eu,~barsy.gr,~barsy.in,~barsy.info,~barsy.io,~barsy.me,~barsy.menu,~barsyonline.menu,~barsy.mobi,~barsy.net,~barsy.online,~barsy.org,~barsy.pro,~barsy.pub,~barsy.ro,~barsy.rs,~barsy.shop,~barsyonline.shop,~barsy.site,~barsy.store,~barsy.support,~barsy.uk,~barsy.co.uk,~barsyonline.co.uk,~*.lutrausercontent.com,~luyani.app,~luyani.net,~*.magentosite.cloud,~mymagic.page,~magicpatterns.app,~magicpatternsapp.com,~hb.cldmail.ru,~mailerpage.io,~subscribepage.io,~matlab.cloud,~modelscape.com,~mwcloudnonprod.com,~polyspace.com,~mayfirst.info,~mcdir.me,~mcdir.ru,~vps.mcdir.ru,~mcpre.ru,~mediatech.by,~mediatech.dev,~hra.health,~medusajs.app,~medusajs.site,~miniserver.com,~memset.net,~messerli.app,~atmeta.com,~apps.fbsbx.com,~*.metaaiusercontent.com,~*.cloud.metacentrum.cz,~custom.metacentrum.cz,~flt.cloud.muni.cz,~usr.cloud.muni.cz,~atoms.world,~pub.atoms.world,~meteorapp.com,~eu.meteorapp.com,~co.pl,~*.azurecontainer.io,~azure-api.net,~azure-mobile.net,~azureedge.net,~azurefd.net,~azurestaticapps.net,~1.azurestaticapps.net,~2.azurestaticapps.net,~3.azurestaticapps.net,~4.azurestaticapps.net,~5.azurestaticapps.net,~6.azurestaticapps.net,~7.azurestaticapps.net,~centralus.azurestaticapps.net,~eastasia.azurestaticapps.net,~eastus2.azurestaticapps.net,~westeurope.azurestaticapps.net,~westus2.azurestaticapps.net,~azurewebsites.net,~australiacentral-01.azurewebsites.net,~australiacentral2-01.azurewebsites.net,~australiaeast-01.azurewebsites.net,~australiasoutheast-01.azurewebsites.net,~austriaeast-01.azurewebsites.net,~belgiumcentral-01.azurewebsites.net,~brazilsouth-01.azurewebsites.net,~brazilsoutheast-01.azurewebsites.net,~canadacentral-01.azurewebsites.net,~canadaeast-01.azurewebsites.net,~centralindia-01.azurewebsites.net,~centralus-01.azurewebsites.net,~centraluseuap-01.azurewebsites.net,~chilecentral-01.azurewebsites.net,~denmarkeast-01.azurewebsites.net,~eastasia-01.azurewebsites.net,~eastasiastage-01.azurewebsites.net,~eastus-01.azurewebsites.net,~eastus2-01.azurewebsites.net,~eastus2euap-01.azurewebsites.net,~eastus3-01.azurewebsites.net,~francecentral-01.azurewebsites.net,~francesouth-01.azurewebsites.net,~germanynorth-01.azurewebsites.net,~germanywestcentral-01.azurewebsites.net,~indiasouthcentral-01.azurewebsites.net,~indonesiacentral-01.azurewebsites.net,~israelcentral-01.azurewebsites.net,~israelnorthwest-01.azurewebsites.net,~italynorth-01.azurewebsites.net,~japaneast-01.azurewebsites.net,~japanwest-01.azurewebsites.net,~jioindiacentral-01.azurewebsites.net,~jioindiawest-01.azurewebsites.net,~koreacentral-01.azurewebsites.net,~koreasouth-01.azurewebsites.net,~malaysiawest-01.azurewebsites.net,~mexicocentral-01.azurewebsites.net,~newzealandnorth-01.azurewebsites.net,~northcentralus-01.azurewebsites.net,~northcentralusstage-01.azurewebsites.net,~northeastus5-01.azurewebsites.net,~northeurope-01.azurewebsites.net,~norwayeast-01.azurewebsites.net,~norwaywest-01.azurewebsites.net,~*.p.azurewebsites.net,~polandcentral-01.azurewebsites.net,~qatarcentral-01.azurewebsites.net,~southafricanorth-01.azurewebsites.net,~southafricawest-01.azurewebsites.net,~southcentralus-01.azurewebsites.net,~southcentralus2-01.azurewebsites.net,~southeastasia-01.azurewebsites.net,~southeastus5-01.azurewebsites.net,~southindia-01.azurewebsites.net,~spaincentral-01.azurewebsites.net,~swedencentral-01.azurewebsites.net,~swedensouth-01.azurewebsites.net,~switzerlandnorth-01.azurewebsites.net,~switzerlandwest-01.azurewebsites.net,~taiwannorth-01.azurewebsites.net,~taiwannorthwest-01.azurewebsites.net,~uaecentral-01.azurewebsites.net,~uaenorth-01.azurewebsites.net,~uksouth-01.azurewebsites.net,~ukwest-01.azurewebsites.net,~westcentralus-01.azurewebsites.net,~westeurope-01.azurewebsites.net,~westindia-01.azurewebsites.net,~westus-01.azurewebsites.net,~westus2-01.azurewebsites.net,~westus3-01.azurewebsites.net,~cloudapp.net,~trafficmanager.net,~blob.core.usgovcloudapi.net,~file.core.usgovcloudapi.net,~web.core.usgovcloudapi.net,~servicebus.usgovcloudapi.net,~usgovcloudapp.net,~usgovtrafficmanager.net,~blob.core.windows.net,~file.core.windows.net,~web.core.windows.net,~servicebus.windows.net,~azure-api.us,~azurewebsites.us,~routingthecloud.com,~sn.mynetname.net,~routingthecloud.net,~routingthecloud.org,~same-app.com,~same-preview.com,~csx.cc,~miren.app,~miren.systems,~mydbserver.com,~webspaceconfig.de,~mittwald.info,~mittwaldserver.info,~typo3server.info,~project.space,~mkm.fan,~mocha.app,~mochausercontent.com,~mocha-sandbox.dev,~modelence.app,~cloud.modelence.app,~sandbox.modelence.app,~modx.dev,~bmoattachments.org,~net.ru,~org.ru,~pp.ru,~my.be,~mythex.app,~hostedpi.com,~caracal.mythic-beasts.com,~customer.mythic-beasts.com,~fentiger.mythic-beasts.com,~lynx.mythic-beasts.com,~ocelot.mythic-beasts.com,~oncilla.mythic-beasts.com,~onza.mythic-beasts.com,~sphinx.mythic-beasts.com,~vs.mythic-beasts.com,~x.mythic-beasts.com,~yali.mythic-beasts.com,~cust.retrosnub.co.uk,~ui.nabu.casa,~kr.object.fin-ncloudstorage.com,~s3-website.kr.object.fin-ncloudstorage.com,~kr.object.private.fin-ncloudstorage.com,~kr.gov-ncloudstorage.com,~kr-private.gov-ncloudstorage.com,~kr.object.gov-ncloudstorage.com,~s3-website.kr.object.gov-ncloudstorage.com,~krs.object.gov-ncloudstorage.com,~s3-website.krs.object.gov-ncloudstorage.com,~kr.object.private.gov-ncloudstorage.com,~krs.object.private.gov-ncloudstorage.com,~kr.objectstorage.ncloud.com,~sg.objectstorage.ncloud.com,~kr.ncloudstorage.com,~kr-naver.ncloudstorage.com,~kr-naver-dev.ncloudstorage.com,~kr-private.ncloudstorage.com,~de.object.ncloudstorage.com,~s3-website.de.object.ncloudstorage.com,~kr.object.ncloudstorage.com,~s3-website.kr.object.ncloudstorage.com,~sg.object.ncloudstorage.com,~s3-website.sg.object.ncloudstorage.com,~us.object.ncloudstorage.com,~s3-website.us.object.ncloudstorage.com,~kr.object.private.ncloudstorage.com,~sg.object.private.ncloudstorage.com,~kr.website.ncloudstorage.com,~kr-naver.website.ncloudstorage.com,~kr-naver-dev.website.ncloudstorage.com,~jp.object.ncpstorage.com,~jp.jp4.object.ncpstorage.com,~jp.jp5.object.ncpstorage.com,~kr.object.ncpstorage.com,~s3-website-jp.object.ncpstorage.com,~jp.object.private.ncpstorage.com,~jp.jp4.object.private.ncpstorage.com,~jp.jp5.object.private.ncpstorage.com,~kr.object.private.ncpstorage.com,~needle.run,~co.site,~cloud.nospamproxy.com,~o365.cloud.nospamproxy.com,~netlib.re,~netlify.app,~4u.com,~nfshost.com,~ipfs.nftstorage.link,~ngo.us,~ngrok.app,~ngrok-free.app,~ngrok.dev,~ngrok-free.dev,~ngrok.io,~ap.ngrok.io,~au.ngrok.io,~eu.ngrok.io,~in.ngrok.io,~jp.ngrok.io,~sa.ngrok.io,~us.ngrok.io,~ngrok.pizza,~ngrok.pro,~torun.pl,~nh-serv.co.uk,~nimsite.uk,~ninjaneer-sites.com,~nippy.site,~mmafan.biz,~myftp.biz,~no-ip.biz,~no-ip.ca,~fantasyleague.cc,~gotdns.ch,~3utilities.com,~blogsyte.com,~ciscofreak.com,~damnserver.com,~ddnsking.com,~ditchyourip.com,~dnsiskinky.com,~dynns.com,~geekgalaxy.com,~health-carereform.com,~homesecuritymac.com,~homesecuritypc.com,~myactivedirectory.com,~mysecuritycamera.com,~myvnc.com,~net-freaks.com,~onthewifi.com,~point2this.com,~quicksytes.com,~securitytactics.com,~servebeer.com,~servecounterstrike.com,~serveexchange.com,~serveftp.com,~servegame.com,~servehalflife.com,~servehttp.com,~servehumour.com,~serveirc.com,~servemp3.com,~servep2p.com,~servepics.com,~servequake.com,~servesarcasm.com,~stufftoread.com,~unusualperson.com,~workisboring.com,~dvrcam.info,~ilovecollege.info,~no-ip.info,~brasilia.me,~ddns.me,~dnsfor.me,~hopto.me,~loginto.me,~noip.me,~webhop.me,~bounceme.net,~ddns.net,~eating-organic.net,~mydissent.net,~myeffect.net,~mymediapc.net,~mypsx.net,~mysecuritycamera.net,~nhlfan.net,~no-ip.net,~pgafan.net,~privatizehealthinsurance.net,~redirectme.net,~serveblog.net,~serveminecraft.net,~sytes.net,~cable-modem.org,~collegefan.org,~couchpotatofries.org,~hopto.org,~mlbfan.org,~myftp.org,~mysecuritycamera.org,~nflfan.org,~no-ip.org,~read-books.org,~ufcfan.org,~zapto.org,~no-ip.co.uk,~golffan.us,~noip.us,~pointto.us,~stage.nodeart.io,~*.developer.app,~noop.app,~*.northflank.app,~*.build.run,~*.code.run,~*.database.run,~*.migration.run,~aberdeen.wa.us,~bainbridge-isl.wa.us,~bellevue.wa.us,~bremerton.wa.us,~centralia.wa.us,~chehalis.wa.us,~forks.wa.us,~gig-harbor.wa.us,~hoquiam.wa.us,~keyport.wa.us,~kingston.wa.us,~olympia.wa.us,~port-angeles.wa.us,~port-ludlow.wa.us,~port-orchard.wa.us,~port-townsend.wa.us,~poulsbo.wa.us,~redmond.wa.us,~renton.wa.us,~sea.wa.us,~seattle.wa.us,~sequim.wa.us,~shelton.wa.us,~silverdale.wa.us,~yarrow-point.wa.us,~noticeable.news,~notion.site,~dnsking.ch,~mypi.co,~myiphost.com,~forumz.info,~soundcast.me,~tcp4.me,~dnsup.net,~hicam.net,~now-dns.net,~ownip.net,~vpndns.net,~dynserv.org,~now-dns.org,~x443.pw,~ntdll.top,~freeddns.us,~nsupdate.info,~nerdpol.ovh,~prvcy.page,~observablehq.cloud,~static.observableusercontent.com,~omgs.page,~omg.lol,~cloudycluster.net,~eureka.zone,~omniwe.site,~123webseite.at,~123website.be,~simplesite.com.br,~123website.ch,~simplesite.com,~123webseite.de,~123hjemmeside.dk,~123miweb.es,~123kotisivu.fi,~123siteweb.fr,~simplesite.gr,~123homepage.it,~123website.lu,~123website.nl,~123hjemmeside.no,~service.one,~website.one,~simplesite.pl,~123paginaweb.pt,~123minsida.se,~onid.ca,~is-a-fullstack.dev,~is-cool.dev,~is-not-a.dev,~localplayer.dev,~is-local.org,~opensocial.site,~*.oaiusercontent.com,~chatgpt.site,~opencraft.hosting,~16-b.it,~32-b.it,~64-b.it,~orsites.com,~operaunite.com,~*.customer-oci.com,~*.oci.customer-oci.com,~*.ocp.customer-oci.com,~*.ocs.customer-oci.com,~*.oraclecloudapps.com,~*.oraclegovcloudapps.com,~*.oraclegovcloudapps.uk,~tech.orange,~can.re,~authgear-staging.com,~authgearapps.com,~outsystemscloud.com,~*.hosting.ovh.net,~*.webpaas.ovh.net,~ownprovider.com,~own.pm,~*.owo.codes,~ox.rs,~myoxypages.com,~oy.lc,~pagelemon.dev,~pgfog.com,~gotpantheon.com,~pantheonsite.io,~*.paywhirl.com,~*.xmit.co,~xmit.dev,~madethis.site,~srv.us,~gh.srv.us,~gl.srv.us,~pdaspace.cz,~mypep.link,~pplx.app,~phronusercontent.com,~forgeblocks.com,~id.forgerock.io,~support.site,~on-web.fr,~*.upsun.app,~upsunapp.com,~ent.platform.sh,~eu.platform.sh,~us.platform.sh,~*.platformsh.site,~*.tst.site,~playcode.site,~pley.games,~onporter.run,~co.bn,~postman-echo.com,~pstmn.io,~mock.pstmn.io,~httpbin.org,~*.prairielearn-user-content.com,~prequalifyme.today,~xen.prgmr.com,~ec.cc,~eu.cc,~gu.cc,~uk.cc,~us.cc,~priv.at,~c01.kr,~eliv-api.kr,~eliv-cdn.kr,~eliv-dns.kr,~mmv.kr,~vki.kr,~dev.project-study.com,~platter-app.dev,~e.id,~chirurgiens-dentistes-en-france.fr,~byen.site,~fs.kg,~bg5.net,~is-a.si,~nyc.mn,~*.cn.st,~pubtls.org,~puter.app,~puter.site,~puter.work,~pymaia.app,~pythonanywhere.com,~eu.pythonanywhere.com,~qa2.com,~qcx.io,~*.sys.qcx.io,~myqnapcloud.cn,~mycloudnas.com,~mynascloud.com,~myqnapcloud.com,~qoto.io,~qualifioapp.com,~ladesk.com,~*.qualyhqpartner.com,~*.qualyhqportal.com,~apps.aos.quanticxusercontent.com,~apps.aos.qa.quanticxusercontent.com,~qbuser.com,~*.quipelements.com,~vapor.cloud,~vaporcloud.io,~rackmaze.com,~rackmaze.net,~cloudsite.builders,~myradweb.net,~servername.us,~web.in,~in.net,~myrdbx.io,~site.rb-hosting.io,~up.railway.app,~*.on-rancher.cloud,~*.on-k3s.io,~*.on-rio.io,~ravpage.co.il,~readthedocs-hosted.com,~readthedocs.io,~rwx.run,~rhcloud.com,~instances.spawn.cc,~*.clusters.rdpa.co,~*.srvrless.rdpa.co,~reliantlabs.dev,~sites.reliantlabs.dev,~reliantpreview.dev,~relumesite.ai,~onrender.com,~app.render.com,~replit.app,~id.replit.app,~firewalledreplit.co,~id.firewalledreplit.co,~repl.co,~id.repl.co,~*.replit.dev,~*.teams.replit.dev,~repl.run,~resindevice.io,~devices.resinstaging.io,~retool.app,~itcouldbewor.se,~aus.basketball,~nz.basketball,~subsc-pay.com,~subsc-pay.net,~git-pages.rit.edu,~rocketpreview.app,~*.builtwithrocket.new,~rocky.page,~rub.de,~ruhr-uni-bochum.de,~io.noc.ruhr-uni-bochum.de,~runable.site,~runable.tech,~ras.ru,~sail.box,~nyat.app,~180r.com,~dojin.com,~sakuratan.com,~sakuraweb.com,~x0.com,~2-d.jp,~bona.jp,~crap.jp,~daynight.jp,~eek.jp,~flop.jp,~halfmoon.jp,~jeez.jp,~matrix.jp,~mimoza.jp,~ivory.ne.jp,~mail-box.ne.jp,~mints.ne.jp,~mokuren.ne.jp,~opal.ne.jp,~sakura.ne.jp,~sumomo.ne.jp,~topaz.ne.jp,~netgamers.jp,~nyanta.jp,~o0o0.jp,~rdy.jp,~rgr.jp,~rulez.jp,~s3.isk01.sakurastorage.jp,~s3.isk02.sakurastorage.jp,~saloon.jp,~sblo.jp,~skr.jp,~tank.jp,~uh-oh.jp,~undo.jp,~rs.webaccel.jp,~user.webaccel.jp,~websozai.jp,~xii.jp,~squares.net,~jpn.org,~kirara.st,~x0.to,~from.tv,~sakura.tv,~*.builder.code.com,~*.dev-builder.code.com,~*.stg-builder.code.com,~*.001.test.code-builder-stg.platform.salesforce.com,~*.aa.crm.dev,~*.ab.crm.dev,~*.ac.crm.dev,~*.ad.crm.dev,~*.ae.crm.dev,~*.af.crm.dev,~*.ci.crm.dev,~*.d.crm.dev,~*.pa.crm.dev,~*.pb.crm.dev,~*.pc.crm.dev,~*.pd.crm.dev,~*.pe.crm.dev,~*.pf.crm.dev,~*.w.crm.dev,~*.wa.crm.dev,~*.wb.crm.dev,~*.wc.crm.dev,~*.wd.crm.dev,~*.we.crm.dev,~*.wf.crm.dev,~sandcats.io,~sanity.run,~sanity.studio,~sav.case,~logoip.com,~logoip.de,~fr-par-1.baremetal.scw.cloud,~fr-par-2.baremetal.scw.cloud,~nl-ams-1.baremetal.scw.cloud,~cockpit.fr-par.scw.cloud,~ddl.fr-par.scw.cloud,~dtwh.fr-par.scw.cloud,~fnc.fr-par.scw.cloud,~functions.fnc.fr-par.scw.cloud,~ifr.fr-par.scw.cloud,~k8s.fr-par.scw.cloud,~nodes.k8s.fr-par.scw.cloud,~kafk.fr-par.scw.cloud,~mgdb.fr-par.scw.cloud,~rdb.fr-par.scw.cloud,~s3.fr-par.scw.cloud,~s3-website.fr-par.scw.cloud,~scbl.fr-par.scw.cloud,~whm.fr-par.scw.cloud,~priv.instances.scw.cloud,~pub.instances.scw.cloud,~k8s.scw.cloud,~cockpit.nl-ams.scw.cloud,~ddl.nl-ams.scw.cloud,~dtwh.nl-ams.scw.cloud,~ifr.nl-ams.scw.cloud,~k8s.nl-ams.scw.cloud,~nodes.k8s.nl-ams.scw.cloud,~kafk.nl-ams.scw.cloud,~mgdb.nl-ams.scw.cloud,~rdb.nl-ams.scw.cloud,~s3.nl-ams.scw.cloud,~s3-website.nl-ams.scw.cloud,~scbl.nl-ams.scw.cloud,~whm.nl-ams.scw.cloud,~cockpit.pl-waw.scw.cloud,~ddl.pl-waw.scw.cloud,~dtwh.pl-waw.scw.cloud,~ifr.pl-waw.scw.cloud,~k8s.pl-waw.scw.cloud,~nodes.k8s.pl-waw.scw.cloud,~kafk.pl-waw.scw.cloud,~mgdb.pl-waw.scw.cloud,~rdb.pl-waw.scw.cloud,~s3.pl-waw.scw.cloud,~s3-website.pl-waw.scw.cloud,~scbl.pl-waw.scw.cloud,~scalebook.scw.cloud,~smartlabeling.scw.cloud,~dedibox.fr,~scw.site,~ams.scw.site,~waw.scw.site,~schokokeks.net,~gov.scot,~service.gov.scot,~mygov.scot,~scrysec.com,~client.scrypted.io,~firewall-gateway.com,~firewall-gateway.de,~my-gateway.de,~my-router.de,~spdns.de,~spdns.eu,~firewall-gateway.net,~my-firewall.org,~myfirewall.org,~spdns.org,~seidat.net,~sellfy.store,~minisite.ms,~senseering.net,~servebolt.cloud,~biz.ua,~co.ua,~pp.ua,~as.sh.cn,~vicp.fun,~yicp.fun,~zicp.fun,~sheezy.games,~shipstatic.com,~myshopblocks.com,~myshopify.com,~shopitsite.com,~shopware.shop,~shopware.store,~co.fo,~com.fo,~wz.io,~wz.org,~mo-siemens.io,~1kapp.com,~appchizi.com,~applinzi.com,~sinaapp.com,~vipsinaapp.com,~siteleaf.net,~sliplane.app,~small-web.org,~aeroport.fr,~avocat.fr,~chambagri.fr,~chirurgiens-dentistes.fr,~experts-comptables.fr,~medecin.fr,~notaires.fr,~pharmacien.fr,~port.fr,~veterinaire.fr,~vp4.me,~*.snowflake.app,~*.privatelink.snowflake.app,~streamlit.app,~streamlitapp.com,~try-snowplow.com,~mysoftr.app,~softr.app,~mafelo.net,~sol.site,~solidres.page,~playstation-cloud.com,~srht.site,~apps.lair.io,~*.stolos.io,~4.at,~my.at,~my.de,~*.nxa.eu,~nx.gw,~*.apps.grok.bot,~*.pages.grok.bot,~*.cursorusercontent.com,~grok.me,~spawnbase.app,~customer.speedpartner.de,~spheron.live,~myspreadshop.at,~myspreadshop.com.au,~myspreadshop.be,~myspreadshop.ca,~myspreadshop.ch,~myspreadshop.com,~myspreadshop.de,~myspreadshop.dk,~myspreadshop.es,~myspreadshop.fi,~myspreadshop.fr,~myspreadshop.ie,~myspreadshop.it,~myspreadshop.net,~myspreadshop.nl,~myspreadshop.no,~myspreadshop.pl,~myspreadshop.se,~myspreadshop.co.uk,~w-corp-staticblitz.com,~w-credentialless-staticblitz.com,~w-staticblitz.com,~bolt.host,~stackhero-network.com,~runs.onstackit.cloud,~stackit.gg,~stackit.rocks,~stackit.run,~stackit.zone,~sryze.cc,~indevs.in,~musician.io,~novecore.site,~staticrun.app,~statichost.page,~feedback.ac,~forms.ac,~assessments.cx,~calculators.cx,~funnels.cx,~paynow.cx,~quizzes.cx,~researched.cx,~tests.cx,~surveys.so,~ipfs.storacha.link,~ipfs.w3s.link,~storebase.store,~strapiapp.com,~media.strapiapp.com,~vps-host.net,~atl.jelastic.vps-host.net,~njs.jelastic.vps-host.net,~ric.jelastic.vps-host.net,~*.strw.app,~streak-link.com,~streaklinks.com,~streakusercontent.com,~soc.srcf.net,~user.srcf.net,~utwente.io,~temp-dns.com,~supabase.co,~realtime.supabase.co,~storage.supabase.co,~supabase.in,~supabase.net,~surge.sh,~syncloud.it,~dscloud.biz,~direct.quickconnect.cn,~dsmynas.com,~familyds.com,~diskstation.me,~dscloud.me,~i234.me,~myds.me,~synology.me,~dscloud.mobi,~dsmynas.net,~familyds.net,~dsmynas.org,~familyds.org,~direct.quickconnect.to,~vpnplus.to,~mytabit.com,~mytabit.co.il,~tabitorder.co.il,~taifun-dns.de,~erp.dev,~web.erp.dev,~ts.net,~*.c.ts.net,~gda.pl,~gdansk.pl,~gdynia.pl,~med.pl,~sopot.pl,~taveusercontent.com,~p.tawk.email,~p.tawkto.email,~tche.br,~site.tb-hosting.com,~directwp.eu,~edugit.io,~s3.teckids.org,~telebit.app,~telebit.io,~*.telebit.xyz,~teleport.sh,~tnas.online,~terramind.io,~*.firenet.ch,~*.svc.firenet.ch,~reservd.com,~thingdustdata.com,~cust.dev.thingdust.io,~reservd.dev.thingdust.io,~cust.disrec.thingdust.io,~reservd.disrec.thingdust.io,~cust.prod.thingdust.io,~cust.testing.thingdust.io,~reservd.testing.thingdust.io,~threadedstack.dev,~tickets.io,~t3.storage.dev,~t3.storageapi.dev,~arvo.network,~azimuth.network,~tlon.network,~torproject.net,~pages.torproject.net,~townnews-staging.com,~12hp.at,~2ix.at,~4lima.at,~lima-city.at,~12hp.ch,~2ix.ch,~4lima.ch,~lima-city.ch,~trafficplex.cloud,~de.cool,~12hp.de,~2ix.de,~4lima.de,~lima-city.de,~1337.pictures,~clan.rip,~lima-city.rocks,~webspace.rocks,~lima.zone,~xwx.me,~*.transurl.be,~*.transurl.eu,~site.transip.me,~*.transurl.nl,~*.triton.zone,~*.2na.am,~tunnelmole.net,~tuxfamily.org,~typedream.app,~pro.typeform.com,~uber.space,~hk.com,~inc.hk,~ltd.hk,~hk.org,~it.com,~umso.co,~lifedb.host,~uncld.dev,~unison-services.cloud,~virtual-user.de,~virtualuser.de,~obj.ag,~name.pm,~sch.tf,~biz.wf,~sch.wf,~org.yt,~rs.ba,~bielsko.pl,~urown.cloud,~dnsupdate.info,~us.org,~v.ua,~val.run,~web.val.run,~vercel.app,~v0.build,~vercel.dev,~vusercontent.net,~tmp.now,~vercel.run,~now.sh,~2038.io,~vibekit.page,~v-info.info,~visordeploy.com,~vistablog.ir,~deus-canvas.com,~vivenushop.com,~vivenushop.dev,~voati.host,~voorloper.cloud,~*.vultrobjects.com,~wafflecell.com,~wal.app,~wasmer.app,~sm.run,~webflow.io,~webflowtest.io,~*.webhare.dev,~hotelwithflight.com,~reserve-online.net,~book.online,~cprapid.com,~pleskns.com,~wp2.host,~pdns.page,~plesk.page,~cpanel.site,~wpsquared.site,~*.wadl.top,~remotewd.com,~box.ca,~pages.wiardweb.com,~toolforge.org,~wmcloud.org,~beta.wmcloud.org,~wmflabs.org,~hrsn.dev,~is-a.dev,~vps.hrsn.net,~localcert.net,~windsurf.app,~windsurf.build,~wirechunk.site,~drive-platform.com,~drive-platform.io,~panel.gg,~daemon.panel.gg,~base44.app,~base44-sandbox.com,~wixsite.com,~wixstudio.com,~editorx.io,~wixstudio.io,~wix.run,~messwithdns.com,~woltlab-demo.com,~myforum.community,~community-pro.de,~diskussionsbereich.de,~community-pro.net,~meinforum.net,~affinitylottery.org.uk,~raffleentry.org.uk,~weeklylottery.org.uk,~wordsmithmcpcontent.com,~staging.wordsmithmcpcontent.com,~wpenginepowered.com,~js.wpenginepowered.com,~myxclade.com,~api.myxclade.com,~*.xenonconnect.de,~half.host,~xport.free,~xport.host,~xport.sh,~cistron.nl,~demon.nl,~xs4all.space,~xtooldevice.com,~*.xver.run,~yandexcloud.net,~storage.yandexcloud.net,~website.yandexcloud.net,~sourcecraft.site,~html2site.com,~c-om.kr,~c-om.us,~official.academy,~yolasite.com,~loc.cc,~ynh.fr,~nohost.me,~noho.st,~za.net,~za.org,~zap.cloud,~zeabur.app,~fj.kg,~*.zerops.app,~prg1-zerops.zone,~*.zerops.zone,~bss.design,~basicserver.io,~virtualserver.io,~enterprisecloud.nu,~zite.so,~zone.id,~nett.to,~zabc.net,~zzo.kr";
// ===== unhijack common library (shared by scanner "unhijack" and "unhijack-monitor") =====
// Requires: PSL_RULES (psl.js) and `connect` from "cloudflare:sockets" in scope.

const UA = "Mozilla/5.0 (compatible; Frontwarden-Scanner/2.0; passive security scan; +https://frontwarden.pages.dev)";
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function retry(fn, tries = 3, base = 300) {
  let last;
  for (let i = 0; i < tries; i++) {
    try { const v = await fn(i); if (v !== undefined && v !== null) return v; } catch (e) { last = e; }
    if (i < tries - 1) await sleep(base * Math.pow(3, i));
  }
  return null;
}
async function tfetch(url, opts = {}, ms = 9000) {
  const c = new AbortController();
  const t = setTimeout(() => c.abort(), ms);
  try { return await fetch(url, { ...opts, signal: c.signal }); } finally { clearTimeout(t); }
}

// ---------- domains / public suffix ----------
function cleanDomain(input) {
  let d = (input || "").trim().toLowerCase();
  d = d.replace(/^[a-z]+:\/\//, "").split("/")[0].split("?")[0].split("#")[0].split("@").pop().split(":")[0];
  d = d.replace(/^\*\./, "").replace(/\.$/, "");
  if (!/^(?=.{3,253}$)([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/.test(d)) return null;
  if (/^\d+\.\d+\.\d+\.\d+$/.test(d)) return null;
  return d;
}
let _psl = null;
function psl() {
  if (_psl) return _psl;
  _psl = { icann: new Set(), all: new Set() };
  for (const r0 of PSL_RULES.split(",")) {
    const priv = r0[0] === "~"; const r = priv ? r0.slice(1) : r0;
    _psl.all.add(r); if (!priv) _psl.icann.add(r);
  }
  return _psl;
}
// returns {suffix, registrable} using ICANN-only or all rules
function pslSplit(d, icannOnly) {
  const set = icannOnly ? psl().icann : psl().all;
  const L = d.split(".");
  let suffixLen = 1;
  for (let i = 0; i < L.length; i++) {
    const cand = L.slice(i).join(".");
    if (set.has("!" + cand)) { suffixLen = L.length - i - 1; break; }
    const wild = i + 1 < L.length ? "*." + L.slice(i + 1).join(".") : null;
    if (set.has(cand) || (wild && set.has(wild))) { suffixLen = L.length - i; break; }
  }
  if (suffixLen >= L.length) return { suffix: d, registrable: null };
  return { suffix: L.slice(-suffixLen).join("."), registrable: L.slice(-(suffixLen + 1)).join(".") };
}
function apex(d) { return pslSplit(d, false).registrable || d; }          // site (incl. private suffixes like loc.cc)
function regDomain(d) { return pslSplit(d, true).registrable || d; }      // ICANN registry domain (RDAP/WHOIS)

// ---------- DNS over HTTPS (JSON + RFC 8484 wire) ----------
const TYPES = { A: 1, NS: 2, CNAME: 5, SOA: 6, TXT: 16, AAAA: 28, DS: 43, DNSKEY: 48, CAA: 257 };
const TYPENAME = Object.fromEntries(Object.entries(TYPES).map(([k, v]) => [v, k]));
const RESOLVERS = {
  cloudflare: { kind: "json", url: "https://cloudflare-dns.com/dns-query", label: "Cloudflare 1.1.1.1" },
  google: { kind: "json", url: "https://dns.google/resolve", label: "Google 8.8.8.8" },
  quad9: { kind: "wire", url: "https://dns.quad9.net/dns-query", label: "Quad9 9.9.9.9" },
  adguard: { kind: "wire", url: "https://unfiltered.adguard-dns.com/dns-query", label: "AdGuard (unfiltered)" },
  opendns: { kind: "wire", url: "https://doh.opendns.com/dns-query", label: "Cisco OpenDNS" },
};
function b64url(u8) { let s = ""; for (const b of u8) s += String.fromCharCode(b); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
function wireQuery(name, type, dnssec) {
  const parts = name.split(".").filter(Boolean);
  const len = 12 + parts.reduce((a, p) => a + p.length + 1, 0) + 1 + 4 + (dnssec ? 11 : 0);
  const b = new Uint8Array(len); const v = new DataView(b.buffer);
  v.setUint16(2, 0x0100); v.setUint16(4, 1); if (dnssec) v.setUint16(10, 1);
  let o = 12;
  for (const p of parts) { b[o++] = p.length; for (const ch of p) b[o++] = ch.charCodeAt(0); }
  b[o++] = 0; v.setUint16(o, TYPES[type]); v.setUint16(o + 2, 1); o += 4;
  if (dnssec) { b[o++] = 0; v.setUint16(o, 41); v.setUint16(o + 2, 4096); v.setUint32(o + 4, 0x00008000); v.setUint16(o + 8, 0); }
  return b;
}
function readName(b, o) {
  const labels = []; let jumped = false, end = o, guard = 0;
  while (guard++ < 128) {
    const l = b[o];
    if (l === 0) { if (!jumped) end = o + 1; break; }
    if ((l & 0xc0) === 0xc0) { if (!jumped) end = o + 2; o = ((l & 0x3f) << 8) | b[o + 1]; jumped = true; continue; }
    let s = ""; for (let i = 1; i <= l; i++) s += String.fromCharCode(b[o + i]); labels.push(s); o += l + 1;
  }
  return [labels.join(".") + ".", end];
}
function parseWire(buf) {
  const b = new Uint8Array(buf); const v = new DataView(buf);
  const flags = v.getUint16(2), qd = v.getUint16(4), an = v.getUint16(6), ns = v.getUint16(8);
  let o = 12;
  for (let i = 0; i < qd; i++) { o = readName(b, o)[1] + 4; }
  const rr = (count) => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const [name, o2] = readName(b, o); o = o2;
      const type = v.getUint16(o), ttl = v.getUint32(o + 4), rdl = v.getUint16(o + 8); o += 10;
      const rd = o; let data = null;
      if (type === 1) data = [...b.slice(rd, rd + 4)].join(".");
      else if (type === 28) { const g = []; for (let k = 0; k < 16; k += 2) g.push(((b[rd + k] << 8) | b[rd + k + 1]).toString(16)); data = g.join(":").replace(/(^|:)0(:0)+(:|$)/, "::").replace(/:{3,}/, "::"); }
      else if (type === 2 || type === 5) data = readName(b, rd)[0];
      else if (type === 6) data = readName(b, rd)[0];
      else if (type === 16) { let s = "", p = rd; while (p < rd + rdl) { const l = b[p]; s += String.fromCharCode(...b.slice(p + 1, p + 1 + l)); p += l + 1; } data = '"' + s + '"'; }
      else if (type === 43) { data = `${v.getUint16(rd)} ${b[rd + 2]} ${b[rd + 3]} ` + [...b.slice(rd + 4, rd + rdl)].map(x => x.toString(16).padStart(2, "0")).join(""); }
      else if (type === 257) { const tl = b[rd + 1]; const tag = String.fromCharCode(...b.slice(rd + 2, rd + 2 + tl)); const val = String.fromCharCode(...b.slice(rd + 2 + tl, rd + rdl)); data = `${b[rd]} ${tag} "${val}"`; }
      out.push({ name, type, TTL: ttl, data }); o = rd + rdl;
    }
    return out;
  };
  const Answer = rr(an), Authority = rr(ns);
  return { Status: flags & 0xf, AD: !!(flags & 0x20), TC: !!(flags & 0x200), Answer, Authority };
}
async function dohOnce(resolver, name, type, dnssec) {
  const R = RESOLVERS[resolver];
  if (R.kind === "json") {
    const r = await tfetch(`${R.url}?name=${encodeURIComponent(name)}&type=${type}${dnssec ? "&do=1" : ""}`, { headers: { accept: "application/dns-json" } }, 5000);
    if (!r.ok) throw new Error("doh " + r.status);
    const j = await r.json();
    if (typeof j.Status !== "number") throw new Error("bad doh");
    return { Status: j.Status, AD: !!j.AD, Answer: j.Answer || [], Authority: j.Authority || [] };
  }
  const r = await tfetch(`${R.url}?dns=${b64url(wireQuery(name, type, dnssec))}`, { headers: { accept: "application/dns-message" } }, 5000);
  if (!r.ok) throw new Error("doh " + r.status);
  return parseWire(await r.arrayBuffer());
}
// Status 2 (SERVFAIL) is returned as-is (meaningful for DNSSEC); network errors retried.
async function dq(name, type, opts = {}) {
  const order = opts.resolvers || ["cloudflare", "google", "quad9"];
  for (const res of order) {
    const v = await retry(() => dohOnce(res, name, type, opts.dnssec), opts.tries || 2, 250);
    if (v) { v.src = res; return v; }
  }
  return null;
}
const recs = (resp, t) => (resp?.Answer || []).filter(a => a.type === TYPES[t]).map(a => String(a.data).replace(/\.$/, "").toLowerCase());

// ---------- multi-resolver view ----------
async function multiResolve(name, types = ["NS", "A"], resolvers = Object.keys(RESOLVERS)) {
  const out = {};
  await Promise.all(resolvers.flatMap(r => types.map(async t => {
    const v = await retry(() => dohOnce(r, name, t, false), 2, 300);
    out[r] = out[r] || {};
    out[r][t] = v ? { status: v.Status, data: [...new Set(recs(v, t))].sort() } : null;
  })));
  return out;
}
function ipToAsnName(ip) {
  if (ip.includes(":")) {
    const full = ip.split("::").length === 2 ? (() => { const [a, b] = ip.split("::"); const A = a ? a.split(":") : [], B = b ? b.split(":") : []; return [...A, ...Array(8 - A.length - B.length).fill("0"), ...B]; })() : ip.split(":");
    const nib = full.map(g => g.padStart(4, "0")).join("").slice(0, 12).split("").reverse().join(".");
    return nib + ".origin6.asn.cymru.com";
  }
  return ip.split(".").slice(0, 3).reverse().join(".") + ".origin.asn.cymru.com";
}
async function asnOf(ip) {
  const v = await dq(ipToAsnName(ip), "TXT", { tries: 2 });
  const t = recs(v, "TXT")[0]; if (!t) return null;
  const m = t.replace(/"/g, "").split("|").map(s => s.trim());
  return m[0] ? m[0].split(" ")[0] : null;
}
async function asnName(asn) {
  const v = await dq(`AS${asn}.asn.cymru.com`, "TXT", { tries: 2 });
  const t = recs(v, "TXT")[0]; if (!t) return null;
  return (t.replace(/"/g, "").split("|")[4] || "").trim() || null;
}

// ---------- registry: RDAP -> WHOIS (port 43) -> registrar WHOIS ----------
const WHOIS_HINT = { io: "whois.nic.io", sh: "whois.nic.sh", ac: "whois.nic.ac", co: "whois.nic.co", me: "whois.nic.me", fi: "whois.fi", finance: "whois.nic.finance", xyz: "whois.nic.xyz", app: "whois.nic.google", dev: "whois.nic.google", gg: "whois.gg", so: "whois.nic.so", money: "whois.nic.money", exchange: "whois.nic.exchange", network: "whois.nic.network", cc: "ccwhois.verisign-grs.com", tv: "tvwhois.verisign-grs.com", com: "whois.verisign-grs.com", net: "whois.verisign-grs.com", org: "whois.publicinterestregistry.org" };
async function whoisQuery(server, q) {
  const s = connect({ hostname: server, port: 43 });
  try {
    const w = s.writable.getWriter(); await w.write(new TextEncoder().encode(q + "\r\n")); w.releaseLock();
    const rd = s.readable.getReader(); let out = ""; const dec = new TextDecoder();
    const deadline = Date.now() + 8000;
    while (out.length < 120000) {
      const r = await Promise.race([rd.read(), sleep(Math.max(1, deadline - Date.now())).then(() => ({ timeout: true }))]);
      if (r.timeout || r.done) break; out += dec.decode(r.value, { stream: true });
    }
    return out;
  } finally { try { s.close(); } catch {} }
}
const EPP = ["clienttransferprohibited", "clientupdateprohibited", "clientdeleteprohibited", "clientrenewprohibited", "clienthold", "servertransferprohibited", "serverupdateprohibited", "serverdeleteprohibited", "serverrenewprohibited", "serverhold", "ok", "active", "pendingtransfer", "pendingdelete", "redemptionperiod", "inactive", "addperiod", "autorenewperiod", "renewperiod", "transferperiod"];
function parseWhois(txt) {
  const lines = txt.split(/\r?\n/);
  const status = []; let expiry = null, registrar = null, rws = null, dnssec = null, nf = false;
  for (const l of lines) {
    const m = l.match(/^\s*([^:]{2,60}):\s*(.*)$/); if (!m) { if (/no match|not found|no data found|no entries found/i.test(l)) nf = true; continue; }
    const k = m[1].trim().toLowerCase(), val = m[2].trim();
    if (/^(domain )?status$/.test(k)) { const tok = val.split(/\s+/)[0].toLowerCase(); if (EPP.includes(tok)) status.push(tok); }
    else if (!expiry && /(registry expiry date|registrar registration expiration date|expiry date|expiration date|expires on|paid-till|expires)$/.test(k)) { const t = Date.parse(val.replace(/ UTC$/, "Z").replace(" ", "T")); if (!isNaN(t)) expiry = new Date(t).toISOString(); }
    else if (!registrar && /^(registrar|sponsoring registrar)$/.test(k) && val) registrar = val;
    else if (/^registrar whois server$/.test(k) && val) rws = val;
    else if (k === "dnssec") dnssec = /signed|yes/i.test(val) && !/unsigned/i.test(val);
  }
  const hasDomain = /^\s*(domain name|domain)\s*:\s*\S+/mi.test(txt);
  return { status: [...new Set(status)], expiry, registrar, rws, dnssec, notFound: nf && !status.length && !hasDomain, hasDomain };
}
async function rdapBootstrap(tld, env) {
  if (env?.KV) { const c = await env.KV.get("iana-rdap", "json"); if (c && c.t > Date.now() - 864e5) return c.m[tld] || null; }
  const j = await retry(async () => { const r = await tfetch("https://data.iana.org/rdap/dns.json", {}, 8000); return r.ok ? r.json() : null; }, 3);
  if (!j) return undefined;
  const m = {}; for (const [tlds, urls] of j.services) for (const t of tlds) m[t] = urls[0].replace(/\/?$/, "/");
  if (env?.KV) await env.KV.put("iana-rdap", JSON.stringify({ t: Date.now(), m }));
  return m[tld] || null;
}
async function registryInfo(d, env) {
  const root = regDomain(d), site = apex(d), tld = root.split(".").pop();
  if (root !== site) return { sharedSuffix: true, root, site, suffix: pslSplit(d, false).suffix };
  const ev = [];
  const base = await rdapBootstrap(tld, env);
  if (base) {
    const j = await retry(async () => {
      const r = await tfetch(`${base}domain/${root}`, { headers: { accept: "application/rdap+json" }, redirect: "follow" }, 9000);
      if (r.status === 404) return { notFound: true };
      if (!r.ok) throw new Error("rdap " + r.status);
      return r.json();
    }, 3, 400);
    if (j && j.notFound) return { root, notFound: true, source: "RDAP " + base };
    if (j) {
      const status = (j.status || []).map(s => s.toLowerCase().replace(/\s+/g, "")).map(s => ({ clienttransferprohibited: 1 })[s] ? s : s);
      const evs = {}; (j.events || []).forEach(e => evs[e.eventAction] = e.eventDate);
      let registrar = null, ianaId = null;
      for (const e of j.entities || []) if ((e.roles || []).includes("registrar")) {
        const fn = (e.vcardArray?.[1] || []).find(x => x[0] === "fn"); registrar = fn?.[3] || e.handle || null;
        ianaId = (e.publicIds || []).find(p => /iana/i.test(p.type))?.identifier || null;
      }
      const norm = status.map(s => s.replace(/^(client|server)(transfer|update|delete|renew)prohibited$/, (x) => x));
      const res = { root, source: `RDAP ${base}domain/${root}`, status: norm, expiry: evs.expiration || null, registrar, ianaId, dnssec: j.secureDNS ? !!j.secureDNS.delegationSigned : null };
      // Some RDAP servers omit expiry (thin registries); fill from WHOIS
      if (!res.expiry || !res.status.length) {
        const w = await whoisFor(root, tld);
        if (w && !w.error) { if (!res.expiry && w.expiry) { res.expiry = w.expiry; res.source += ` + WHOIS ${w.server}`; } if (!res.status.length && w.status.length) { res.status = w.status; res.source += ` + WHOIS ${w.server}`; } }
      }
      return res;
    }
    ev.push("RDAP unreachable after 3 tries");
  }
  const w = await whoisFor(root, tld);
  if (!w || w.error) { const wc = await whoisCom(root); if (wc) return wc; }
  if (w && !w.error) return { root, source: `WHOIS ${w.server}`, status: w.status, expiry: w.expiry, registrar: w.registrar, dnssec: w.dnssec, notFound: w.notFound, raw: w.raw };
  return { root, error: (ev.concat(w?.error || "WHOIS unreachable")).join("; ") };
}
// third source: whois.com relay of registry data (used when registry RDAP rate-limits and port-43 WHOIS is retired)
async function whoisCom(root) {
  const t = await retry(async () => { const r = await tfetch(`https://www.whois.com/whois/${root}`, { headers: { "user-agent": "Mozilla/5.0" } }, 10000); if (!r.ok) throw new Error("wc " + r.status); const x = await r.text(); return /df-label/.test(x) ? x : null; }, 2, 800);
  if (!t) return null;
  const f = {}; for (const m of t.matchAll(/<div class="df-label">([^<]*)<\/div><div class="df-value">([\s\S]*?)<\/div>/g)) { const k = m[1].replace(/:$/, "").trim(); if (!(k in f)) f[k] = m[2].replace(/&amp;/g, "&").replace(/&#39;/g, "'"); }
  if ((f["Domain"] || "").toLowerCase() !== root) return null;
  const status = (f["Status"] || "").split(/<br\s*\/?>/).map(x => x.trim().toLowerCase().replace(/\s+/g, "")).filter(x => EPP.includes(x));
  const exp = f["Expires On"] && !isNaN(Date.parse(f["Expires On"])) ? new Date(Date.parse(f["Expires On"] + "T00:00:00Z")).toISOString() : null;
  return { root, source: `whois.com relay of registry data (registry RDAP rate-limited, port-43 WHOIS retired for .${root.split(".").pop()})`, status, expiry: exp, registrar: f["Registrar"] || null, raw: `Status: ${f["Status"] || ""}\nExpires On: ${f["Expires On"] || ""}\nRegistrar: ${f["Registrar"] || ""} (IANA ${f["IANA ID"] || "?"})` };
}
async function whoisFor(root, tld) {
  let server = WHOIS_HINT[tld];
  if (!server) {
    const iana = await retry(() => whoisQuery("whois.iana.org", tld), 2, 400);
    server = iana && (iana.match(/^\s*(?:refer|whois):\s*(\S+)/mi) || [])[1];
  }
  if (!server) return { error: "no WHOIS server for ." + tld };
  const txt = await retry(async () => { const t = await whoisQuery(server, root); if (!t) return null; if (/TLD is not supported/i.test(t)) return "UNSUPPORTED"; const pp = parseWhois(t); return (pp.hasDomain || pp.notFound) ? t : null; }, 3, 700);
  if (txt === "UNSUPPORTED") return { error: "WHOIS retired for ." + tld };
  if (!txt) return { error: "WHOIS " + server + " unreachable or rate-limited" };
  let p = parseWhois(txt);
  // thin registry or missing fields -> registrar WHOIS (second server)
  if ((!p.status.length || !p.expiry) && p.rws && p.rws !== server) {
    const t2 = await retry(() => whoisQuery(p.rws.replace(/^whois:\/\//, ""), root), 2, 400);
    if (t2 && parseWhois(t2).hasDomain) { const p2 = parseWhois(t2); p = { ...p, status: p.status.length ? p.status : p2.status, expiry: p.expiry || p2.expiry, registrar: p.registrar || p2.registrar }; server += " + " + p.rws; }
  }
  const raw = txt.split(/\r?\n/).filter(l => /status|expir|registrar:|paid-till/i.test(l)).slice(0, 8).join("\n");
  return { server, ...p, raw };
}

// ---------- providers ----------
function dnsProvider(nsList) {
  const s = (nsList || []).join(" ");
  const P = [[/cloudflare\.com/, "Cloudflare"], [/awsdns/, "AWS Route 53"], [/domaincontrol\.com/, "GoDaddy"], [/registrar-servers\.com/, "Namecheap"], [/googledomains\.com|squarespacedns|google\.com/, "Squarespace / Google"], [/nsone\.net/, "NS1"], [/dnsimple/, "DNSimple"], [/azure-dns/, "Azure DNS"], [/vercel-dns/, "Vercel"], [/nsxx|netlify/, "Netlify"], [/gandi\.net/, "Gandi"], [/markmonitor|akam/, "MarkMonitor / Akamai"], [/ultradns/, "UltraDNS"], [/dynect|dyn\.com/, "Oracle Dyn"], [/porkbun/, "Porkbun"], [/name\.com/, "Name.com"], [/hover/, "Hover"], [/digitalocean/, "DigitalOcean"], [/eurodns/, "EuroDNS"], [/dynadot/, "Dynadot"], [/iwantmyname/, "iwantmyname"]];
  for (const [re, n] of P) if (re.test(s)) return n;
  return null;
}
function nsProviderSet(nsList) { return [...new Set((nsList || []).map(n => apex(n.replace(/\.$/, ""))))]; }
function registrarKey(name) {
  const s = (name || "").toLowerCase();
  if (/markmonitor/.test(s)) return "markmonitor"; if (/csc corporate|cscglobal|csc /.test(s)) return "csc";
  if (/cloudflare/.test(s)) return "cloudflare"; if (/godaddy/.test(s)) return "godaddy"; if (/namecheap/.test(s)) return "namecheap";
  if (/squarespace|google/.test(s)) return "squarespace"; if (/amazon|route 53|gandi/.test(s)) return /gandi/.test(s) ? "gandi" : "aws";
  if (/com laude/.test(s)) return "comlaude"; if (/safenames/.test(s)) return "safenames"; if (/porkbun/.test(s)) return "porkbun";
  if (/eurodns/.test(s)) return "eurodns"; if (/dynadot/.test(s)) return "dynadot"; if (/tucows|hover/.test(s)) return "tucows";
  return null;
}
// Registrars that publicly offer Registry Lock (verified product pages; others: ask)
const REGLOCK_OFFER = { markmonitor: "MarkMonitor offers Registry Lock to its clients.", csc: "CSC offers Registry Lock (MultiLock).", comlaude: "Com Laude offers Registry Lock.", safenames: "Safenames offers Registry Lock.", cloudflare: "Cloudflare Registrar offers Registry Lock on Enterprise (Custom Domain Protection)." };

// ---------- registrars with a recent, publicly confirmed breach ----------
// Shared by the scanner and the monitor (injected into both by patches/apply_fixes.py).
// Only breaches confirmed by the registrar itself or credible press, each with its source.
// A domain is flagged for FLAG_DAYS after disclosure: long enough to rotate credentials, not forever.
// Match: IANA registrar id from RDAP first, then whole words of the registrar name (RDAP fn / WHOIS "Registrar:").
const REGISTRAR_BREACH_FLAG_DAYS = 180;
const REGISTRAR_BREACHES = [
  { id: "easydns-2026-11", name: "easyDNS", ianaIds: ["469"], words: ["easydns"], breached: "2026-11-25", disclosed: "2026-11-27",
    summary: "easyDNS disclosed a breach on 27 Nov 2026: attackers got into its systems on 25 Nov and copied customer data.",
    leaked: "names, emails, addresses, phone numbers, limited billing data (card last 4 and expiry), unsalted easyMail password hashes, and AWS keys customers stored for easyRoute53. easyDNS says control panel passwords and API keys were not exposed.",
    source: "https://easydns.com/blog/2026/11/27/easydns-data-breach/",
    extra: "If you stored an AWS key for easyRoute53, rotate it. Change any easyMail password." },
  { id: "internetx-2026-12", name: "InterNetX", ianaIds: ["151"], words: ["internetx"], breached: "2026-12-05", disclosed: "2026-12-07",
    summary: "InterNetX (AutoDNS) disclosed unauthorized access to its systems on 7 Dec 2026; attackers changed DNS records of individual customers.",
    leaked: "DNS records of individual customers were manipulated (a brief change was reversed). All transfer auth codes were reset as a precaution.",
    source: "https://domainnamewire.com/2026/12/07/internetx-reports-security-breach-goes-into-lockdown-mode/",
    extra: "Compare your zone in AutoDNS with your own records, and treat any auth code issued before the reset as void." },
  { id: "dominiospt-2026-12", name: "Dominios.pt", ianaIds: [], words: ["dominios pt"], breached: "2026-12-14", disclosed: "2026-12-22",
    summary: "Dominios.pt confirmed on 22 Dec 2026 that customer data was accessed and taken in an incident detected on 14 Dec.",
    leaked: "Customer Area usernames and (protected) passwords, plus names, emails, addresses, phone numbers, company names and support tickets sent since 21 Oct. All passwords and 2FA were reset.",
    source: "https://www.rtp.pt/noticias/economia/tecnologica-dominiospt-alvo-de-ciberataque-que-acede-a-dados-pessoais-de-clientes_n1787254",
    extra: "Set a new unique password and re-enrol 2FA from the official site; Dominios.pt never asks for passwords or codes by email, phone or SMS." },
  { id: "above-2026-12", name: "Above.com", ianaIds: ["940"], words: ["above com"], breached: "2026-12-15", disclosed: "2026-12-22",
    summary: "Above.com disclosed on 22 Dec 2026 that an attacker got into customer databases (found 15 Dec).",
    leaked: "payment card numbers (encrypted, but the attacker likely got the key), contact details, emails, IP addresses and account balances. Passwords were force-reset and API keys are being replaced.",
    source: "https://domainnamewire.com/2026/12/22/above-com-hacked-credit-card-numbers-stolen/",
    extra: "Treat the card on file as compromised and replace it. Replace any Above.com API key." },
  { id: "megazone-hostingkr-2026-12", name: "Megazone (HOSTING.KR)", ianaIds: ["1489"], words: ["megazone", "hosting kr", "hostingkr"], breached: "2026-12-17", disclosed: "2026-12-21",
    summary: "Megazone's HOSTING.KR disclosed on 21 Dec 2026 that customer data leaked after unauthorized access on 17 Dec (press reports followed on 22 Dec).",
    leaked: "names, emails and domain names of some customers who had applied to change a domain's owner or admin contact (the attacker abused an account-change lookup API). Megazone says phone numbers, account numbers and passwords were not exposed; the number of customers affected was not disclosed.",
    source: "https://help.hosting.kr/hc/ko/articles/65611878527129",
    extra: "Expect fake HOSTING.KR emails about expiry, renewal payment or ownership checks that name your domain; sign in only at hosting.kr directly, and confirm the domain lock is on." },
];
const REGISTRAR_BREACH_STEPS = [
  "Change the registrar account password and turn on 2FA (a hardware key if offered); sign out other sessions and remove unknown users and API keys.",
  "Confirm the domain still has its registrar lock / transfer lock (clientTransferProhibited) and that no transfer is pending.",
  "Check that your nameservers and DS (DNSSEC) records are the ones you set, and watch for changes.",
  "Expect phishing that uses the leaked contact details: the registrar won't ask for passwords or codes.",
  "If the account controls a high-value domain, consider moving it to a registrar that offers Registry Lock.",
];
// -> null, or { ...breach, registrar, ianaId, until, advice[] } while the flag window is open
function registrarBreach(registrar, ianaId, now = Date.now()) {
  const id = ianaId == null ? "" : String(ianaId).trim(), name = String(registrar || "");
  if (!id && !name) return null;
  // names are compared as whole lowercase words ("Above.com Pty Ltd." -> " above com pty ltd "), never as URLs
  const norm = " " + name.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim() + " ";
  const b = REGISTRAR_BREACHES.find(x => (id && x.ianaIds.includes(id)) || (name && x.words.some(w => norm.includes(" " + w + " "))));
  if (!b) return null;
  const until = Date.parse(b.disclosed + "T00:00:00Z") + REGISTRAR_BREACH_FLAG_DAYS * 864e5;
  if (now > until) return null;
  const { words, ianaIds, ...pub } = b;
  return { ...pub, registrar: name || b.name, ianaId: id || null, until: new Date(until).toISOString().slice(0, 10), advice: [...REGISTRAR_BREACH_STEPS, b.extra] };
}
// ---------- incidents (verified, with sources) ----------
const INCIDENTS = {
  curve22: { t: "Curve Finance, Aug 2022: DNS at its provider (iwantmyname) was tampered with and curve.fi served a clone that asked for token approvals; about $570k stolen. Its second domain on a different DNS provider stayed safe.", u: "https://www.theblock.co/news/defi/2022-08-09-curve-finance-resolves-hack-from-earlier-today-162604" },
  balancer23: { t: "Balancer, Sep 2023: a social-engineering attack on registrar EuroDNS changed balancer.fi's nameservers; a cloned frontend (Angel Drainer) took about $238k.", u: "https://medium.com/balancer-protocol/dns-security-incident-post-mortem-1b1feb735aca" },
  galxe23: { t: "Galxe, Oct 2023: an attacker sent fake documents to registrar Dynadot's support, took over the account and redirected galxe.com; about $270k from ~1,120 users.", u: "https://blog.galxe.com/oct-6th-dns-security-incident-statement-0cfc789bf9dc" },
  squarespace24: { t: "Compound, Celer, Pendle and others, Jul 2024: Squarespace (ex-Google Domains) accounts were taken over and nameservers pointed at drainer sites.", u: "https://krebsonsecurity.com/2024/07/researchers-weak-security-defaults-enabled-squarespace-domains-hijacks" },
  ledger23: { t: "Ledger Connect Kit, Dec 2023: a phished npm account shipped a drainer inside a JS library that dapps (SushiSwap, Revoke.cash) loaded live; about $600k.", u: "https://www.ledger.com/blog/security-incident-report" },
  badger21: { t: "BadgerDAO, Dec 2021: a leaked Cloudflare API key let attackers inject a script through Cloudflare Workers that requested token approvals; about $120M.", u: "https://www.coindesk.com/business/2021/12/10/badgerdao-reveals-details-of-how-it-was-hacked-for-120m" },
};

// ---------- drainer / secrets scanning ----------
const SAFE_SPENDERS = new Set([
  "0x000000000022d473030f116ddee9f6b43ac78ba3", // Permit2
  "0x3fc91a3afd70395cd496c647d5a6cc9d4b2b7fad", "0x66a9893cc07d91d95644aedd05d03f95e1dba8af", "0xef1c6e67703c7bd7107eed8303fbe6ec2554bf6b", // Uniswap Universal Routers
  "0x68b3465833fb72a70ecdf485e0e4c7bd8665fc45", "0xe592427a0aece92de3edee1f18e0157c05861564", "0x7a250d5630b4cf539739df2c5dacb4c659f2488d", // Uniswap routers
  "0x1111111254eeb25477b68fb85ed929f73a960582", "0x111111125421ca6dc452d289314280a0f8842a65", // 1inch
  "0xdef1c0ded9bec7f1a1670819833240f027b25eff", // 0x
  "0x1e0049783f008a0085193e00003d00cd54003c71", "0x00000000000000adc04c56bf30ac9d3c0aaf14dc", "0x0000000000000068f116a894984e2db1123eb395", // OpenSea conduit / Seaport
  "0xba12222222228d8ba445958a75a0704d566bf2c8", // Balancer vault
  "0xc92e8bdf79f0507f65a392b0ab4667716bfe0110", // CoW relayer
  "0x216b4b4ba9f3e719726886d34a177484278bfcae", "0x6a000f20005980200259b80c5102003040001068", // ParaSwap
]);
const NAMED_DRAINER = /\b(inferno|angel|pink|ms|ace|venom|monkey|medusa|atomic|chick|pussy|vanish|cerberus|nova|rainbow|spyware|mrkt)[ _-]?drainer\b/i;
const WS_OK = /(walletconnect\.(com|org)|reown\.com|infura\.io|alchemy(api)?\.io|quiknode\.pro|quicknode|ankr\.com|pusher(app)?\.com|intercom\.io|sentry\.io|ably\.(io|net)|drpc\.org|llamarpc|publicnode\.com|blastapi\.io|chainstack|nodereal|binance\.org|bnbchain|coinbase\.com|ws-feed|cloudflare|firebaseio\.com|supabase\.co|hotjar|segment|mixpanel|posthog|livepeer|crisp\.chat|tawk\.to|zendesk|helpscout|freshchat|socket\.io|pyth\.network|1inch\.(io|dev)|0x\.org|layerzero|thegraph|goldsky|tenderly|onramper|moonpay|transak|ramp\.network|squidrouter|lifi|li\.fi|socket\.tech|rabby|metamask|phantom|solana|helius|triton)/i;
function around(s, i, n = 90) { return s.slice(Math.max(0, i - n), i + n).replace(/\s+/g, " "); }
function scanJS(text, where, siteApex) {
  const f = [];
  const has = k => text.indexOf(k) !== -1;
  const push = (level, sig, i, detail) => { if (f.length < 12) f.push({ level, sig, where, detail, sample: around(text, i) }); };
  // strong: named drainer kits
  if (/drainer/i.test(text.slice(0, 1)) || text.toLowerCase().indexOf("drainer") !== -1) {
    const m = text.match(NAMED_DRAINER); if (m) push("strong", "named-drainer", m.index, `Known drainer kit name "${m[0]}" in code`);
  }
  // strong: hardcoded approval calldata to unknown spender
  for (const sel of ["a22cb465", "095ea7b3", "39509351"]) {
    let i = text.indexOf(sel);
    let guard = 0;
    while (i !== -1 && guard++ < 20) {
      const m = text.slice(i, i + 80).match(/^(a22cb465|095ea7b3|39509351)0{24}([0-9a-fA-F]{40})/);
      if (m && !SAFE_SPENDERS.has("0x" + m[2].toLowerCase())) { push("strong", "approval-calldata", i, `Hardcoded ${({ a22cb465: "setApprovalForAll", "095ea7b3": "approve", "39509351": "increaseAllowance" })[m[1]]} calldata to 0x${m[2]}`); break; }
      i = text.indexOf(sel, i + 8);
    }
  }
  if (has("setApprovalForAll") || has("increaseAllowance") || has("approve(")) {
    const re = /\.(setApprovalForAll|approve|increaseAllowance)\(\s*["'](0x[0-9a-fA-F]{40})["']\s*,\s*([^)]{0,90})\)/g; let m, g = 0;
    while ((m = re.exec(text)) && g++ < 50) {
      const sp = m[2].toLowerCase(); if (SAFE_SPENDERS.has(sp)) continue;
      const unlimited = m[1] === "setApprovalForAll" ? /^(!0|true)\b/.test(m[3].trim()) : /MaxUint256|maxUint256|MAX_UINT|0xf{60,}|115792089237316195423570985008687907853269984665640564039457584007913129639935|2\s*\*\*\s*256|2n\s*\*\*\s*256n/i.test(m[3]);
      if (unlimited) { push("strong", "hardcoded-approval", m.index, `${m[1]} to hardcoded address ${m[2]} with unlimited amount`); break; }
    }
  }
  // strong: obfuscated remote loaders
  if (has("atob")) {
    const m = text.match(/\b(eval|Function)\s*\(\s*atob\s*\(|new\s+Function\s*\(\s*atob\s*\(|document\.write\s*\(\s*atob\s*\(|\.src\s*=\s*atob\s*\(|import\s*\(\s*atob\s*\(/);
    if (m) push("strong", "obfuscated-loader", m.index, "Code decodes a hidden string and executes or loads it (eval/Function/src from atob)");
  }
  // medium
  if (has("eth_sign")) { const m = text.match(/method\s*:\s*["']eth_sign["']/); if (m) push("medium", "eth_sign", m.index, "Calls eth_sign (blind signing). Legit apps use personal_sign / signTypedData."); }
  if (has("WebSocket")) {
    const re = /new\s+WebSocket\s*\(\s*["'`](wss?:\/\/([^"'`\/:]+))/g; let m, g = 0;
    while ((m = re.exec(text)) && g++ < 20) { const h = m[2].toLowerCase(); if (WS_OK.test(h) || (siteApex && (h === siteApex || h.endsWith("." + siteApex)))) continue; push("medium", "ws-unknown", m.index, `Opens a WebSocket to an unrecognized host ${h}`); break; }
  }
  if (has("p,a,c,k,e,")) { const i = text.indexOf("eval(function(p,a,c,k,e,"); if (i !== -1) push("medium", "packer", i, "Packed/obfuscated eval code"); }
  return f;
}
function mask(s) { return s.length <= 10 ? s.slice(0, 2) + "***" : s.slice(0, 6) + "…" + s.slice(-4); }
function scanSecrets(text, where) {
  const out = []; const P = [
    [/AKIA[0-9A-Z]{16}(?![0-9A-Z])/g, "AWS access key ID"], [/-----BEGIN (?:RSA |EC |OPENSSH |)PRIVATE KEY-----/g, "Private key block"],
    [/\bsk_live_[0-9a-zA-Z]{24,}/g, "Stripe live secret key"], [/\bghp_[A-Za-z0-9]{36}\b/g, "GitHub personal access token"], [/\bgithub_pat_[A-Za-z0-9_]{60,}/g, "GitHub fine-grained token"],
    [/\bxox[bpas]-[0-9A-Za-z-]{20,}/g, "Slack token"], [/\bsk-(?:proj-)?[A-Za-z0-9_-]{40,}/g, "OpenAI API key"], [/\bSG\.[A-Za-z0-9_-]{22}\.[A-Za-z0-9_-]{43}\b/g, "SendGrid API key"],
    [/(?:private_?key|privkey|mnemonic|PRIVATE_KEY)["']?\s*[:=]\s*["'](0x[0-9a-fA-F]{64})["']/g, "Hardcoded wallet private key"],
  ];
  for (const [re, label] of P) { const m = re.exec(text); if (m) out.push({ label, where, value: mask(m[1] || m[0]) }); re.lastIndex = 0; }
  return out;
}

// ---------- site fetch (homepage + scripts) ----------
async function fetchHome(d) {
  const hosts = [d]; if (!d.startsWith("www.")) hosts.push("www." + d);
  let lastErr = null;
  for (const host of hosts) {
    const r = await retry(async () => {
      const res = await tfetch(`https://${host}/`, { redirect: "follow", headers: { "user-agent": UA, accept: "text/html,*/*" } }, 10000);
      return res;
    }, 2, 500);
    if (!r) { lastErr = "no response from " + host; continue; }
    const html = (await r.text()).slice(0, 800000);
    const challenged = r.headers.get("cf-mitigated") === "challenge" || (r.status === 403 && /challenge-platform|cf-chl|Just a moment/i.test(html)) || (r.status === 429);
    if (challenged) { lastErr = `bot protection challenge on ${host} (HTTP ${r.status})`; continue; }
    if ((r.status >= 520 && r.status <= 530) || /^\s*error code: 1\d{3}\s*$/.test(html.slice(0, 64))) { lastErr = `${host} unreachable (HTTP ${r.status}${/error code: (\d+)/.test(html.slice(0, 64)) ? ", Cloudflare error " + html.match(/error code: (\d+)/)[1] : ""})`; continue; }
    return { ok: true, host, status: r.status, url: r.url, headers: r.headers, html };
  }
  return { ok: false, error: lastErr };
}
// F2: drop HTML comments (incl. IE conditional comments) before looking for <script> tags.
// Comment markers inside <script>/<style> raw text are NOT comments (HTML tokenizer rules),
// so they are skipped; otherwise '<!--' inside a JS string could hide a later real script tag.
const JS_TYPES = new Set(["text/javascript", "application/javascript", "module", "application/ecmascript", "text/ecmascript", "application/x-javascript", "text/jscript"]);
function stripHtmlComments(html) {
  html = String(html || ""); const low = html.toLowerCase(), L = html.length;
  let out = "", i = 0, nc = -2, ns = -2, nt = -2;
  const nxt = (cur, pat) => (cur !== -1 && cur < i ? low.indexOf(pat, i) : cur);
  while (i < L) {
    nc = nxt(nc, "<!--"); ns = nxt(ns, "<script"); nt = nxt(nt, "<style");
    const c = [nc, ns, nt].filter(x => x >= 0); if (!c.length) { out += html.slice(i); break; }
    const n = Math.min(...c);
    if (n === nc) {
      out += html.slice(i, n);
      if (html.startsWith("<!-->", n)) i = n + 5; else if (html.startsWith("<!--->", n)) i = n + 6;
      else { const e = html.indexOf("-->", n + 4); i = e < 0 ? L : e + 3; }
      continue;
    }
    const close = n === ns ? "</script" : "</style"; const e = low.indexOf(close, n + 1);
    if (e < 0) { out += html.slice(i); break; }
    out += html.slice(i, e + close.length); i = e + close.length;
  }
  // downlevel-revealed conditional comments (<![if !IE]>...<![endif]>) render in modern browsers: keep content
  return out.replace(/<!\[if[^\]]*\]>|<!\[endif\]>/gi, "");
}
function scriptSrcs(html, baseUrl) {
  html = stripHtmlComments(html);
  const out = [];
  for (const m of html.matchAll(/<script\b([^>]*)>/gi)) {
    const attrs = m[1]; const src = (attrs.match(/\bsrc\s*=\s*["']?([^"'\s>]+)/i) || [])[1];
    if (!src) continue;
    const ty = ((attrs.match(/\btype\s*=\s*["']?([^"'\s>]+)/i) || [])[1] || "").toLowerCase();
    if (ty && !JS_TYPES.has(ty)) continue; // ld+json, templates, importmap: not executed as script
    if (/\bnomodule\b/i.test(attrs)) continue; // skipped by every module-capable browser
    let u; try { u = new URL(src.replace(/&amp;/g, "&"), baseUrl); } catch { continue; }
    if (!/^https?:$/.test(u.protocol)) continue;
    out.push({ url: u.href, host: u.hostname, sri: /\bintegrity\s*=/i.test(attrs), module: /type\s*=\s*["']?module/i.test(attrs) });
  }
  // modulepreload links are first-party bundles too
  for (const m of html.matchAll(/<link\b[^>]*rel=["']?modulepreload["']?[^>]*>/gi)) { const h = (m[0].match(/href=["']?([^"'\s>]+)/i) || [])[1]; if (h) try { const u = new URL(h, baseUrl); out.push({ url: u.href, host: u.hostname, sri: /integrity=/i.test(m[0]), preload: true }); } catch {} }
  const seen = new Set(); return out.filter(s => !seen.has(s.url) && seen.add(s.url));
}
function inlineScripts(html) { return [...stripHtmlComments(html).matchAll(/<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)].map(m => m[1]).join("\n;\n").slice(0, 400000); }
async function sha256(buf) { const h = await crypto.subtle.digest("SHA-256", buf); return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join(""); }
// Pure-data config scripts (2026-12-29). A third-party script that is nothing but one or more assignments of JSON
// literals to window/self/globalThis properties (next-runtime-env `__ENV.js`, small build/runtime configs) cannot run
// code by itself. Its values change on every deploy (commit SHA, flags, fees), which fired "Third-party script content
// changed" on magiceden.io for a 215-byte __ENV.js on 2026-12-29. Such a file is hashed by its SHAPE: target names,
// keys (sorted), array lengths and value types. Values that can redirect or rob users stay in the hash exactly: the
// origin of every URL inside a string, EVM (0x...) and Solana (base58) addresses, and any string that looks like
// markup or code. Anything that is not pure JSON data (a function, a call, a second statement of any other kind, a
// comment) is hashed byte for byte as before, so a config that turns into code always alerts.
// TP_CANON_V tags snapshots whose stored hashes use this form; the first run on an older snapshot re-baselines a
// pure-data script once without alerting (code is never re-baselined).
const CANON_MAX = 65536, TP_CANON_V = 2, DATA_MAX_STMTS = 50;
const DATA_TARGET_DENY = /^(on|location$|document$|top$|parent$|opener$|frames$|self$|window$|globalThis$|name$|origin$|__proto__$|constructor$|prototype$)/;
const EVM_ADDR = /^0x[0-9a-fA-F]{40}$/, B58_ADDR = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/, HEXISH = /^[0-9a-fA-F]+$/;
const CODEISH = /[<>`]|\bjavascript:|\bdata:|\bvbscript:|\beval\b|\bfunction\b|=>|\bimport\b|\brequire\s*\(|\bfetch\s*\(/i;
// index just past the JSON object/array that starts at t[i], or -1 (strings and escapes are skipped)
function jsonEnd(t, i) {
  if (t[i] !== "{" && t[i] !== "[") return -1;
  let depth = 0, str = false;
  for (let j = i; j < t.length; j++) {
    const c = t[j];
    if (str) { if (c === "\\") j++; else if (c === '"') str = false; continue; }
    if (c === '"') str = true;
    else if (c === "{" || c === "[") depth++;
    else if ((c === "}" || c === "]") && --depth === 0) return j + 1;
  }
  return -1;
}
function strShape(v) {
  const s = v.trim();
  if (CODEISH.test(s)) return JSON.stringify(v);
  const origins = [...s.matchAll(/(?:^|[^A-Za-z0-9+.-])((?:https?|wss?):)?\/\/([^\s"'\/?#\\]+)/gi)].map(m => (m[1] || "").toLowerCase() + "//" + m[2].toLowerCase());
  if (origins.length) return "url:" + JSON.stringify(origins);
  if (EVM_ADDR.test(s) || (B58_ADDR.test(s) && !HEXISH.test(s))) return "addr:" + JSON.stringify(s);
  return "str";
}
function dataShape(v) {
  if (Array.isArray(v)) return "[" + v.map(dataShape).join(",") + "]";
  if (v && typeof v === "object") return "{" + Object.keys(v).sort().map(k => JSON.stringify(k) + ":" + dataShape(v[k])).join(",") + "}";
  if (typeof v === "string") return strShape(v);
  return v === null ? "null" : typeof v;
}
function canonScript(text, size) {
  if (!(size < CANON_MAX)) return null;
  const t = String(text).replace(/^\uFEFF/, ""), out = []; let i = 0;
  const ws = () => { while (i < t.length && /\s/.test(t[i])) i++; };
  for (;;) {
    ws(); if (i >= t.length) break;
    const m = /^(window|self|globalThis)\.([A-Za-z_$][\w$]*)\s*=\s*/.exec(t.slice(i, i + 300));
    if (!m || DATA_TARGET_DENY.test(m[2]) || out.length >= DATA_MAX_STMTS) return null;
    i += m[0].length; const e = jsonEnd(t, i); if (e < 0) return null;
    let v; try { v = JSON.parse(t.slice(i, e)); } catch { return null; }
    out.push(m[1] + "." + m[2] + "=" + dataShape(v)); i = e; ws(); if (t[i] === ";") i++;
  }
  return out.length ? "fw-data-v" + TP_CANON_V + "\n" + out.join(";\n") : null;
}
async function scriptHash(buf, text) { const raw = await sha256(buf); const c = canonScript(text, buf.byteLength); return c ? { hash: await sha256(new TextEncoder().encode(c)), raw, canon: true } : { hash: raw, raw, canon: false }; }
function isFirstParty(host, siteApex) { return host === siteApex || host.endsWith("." + siteApex); }
// fetch up to `max` scripts (first-party first), return bodies scanned + hashes
async function fetchScripts(list, siteApex, max = 6, hashThirdParty = true) {
  const fp = list.filter(s => isFirstParty(s.host, siteApex) && !s.preload), pre = list.filter(s => s.preload), tp = list.filter(s => !isFirstParty(s.host, siteApex));
  const pick = [...fp.slice(0, 3), ...tp.slice(0, 3), ...pre.slice(0, 2), ...fp.slice(3)].slice(0, max);
  return Promise.all(pick.map(async s => {
    const r = await retry(async () => { const x = await tfetch(s.url, { headers: { "user-agent": UA } }, 9000); return x.ok ? x : null; }, 2, 400);
    if (!r) return { ...s, error: true };
    const buf = await r.arrayBuffer(); const text = new TextDecoder().decode(buf.byteLength > 3000000 ? buf.slice(0, 3000000) : buf);
    const map = (text.slice(-400).match(/[#@]\s*sourceMappingURL=([^\s'"]+)/) || [])[1] || r.headers.get("sourcemap") || r.headers.get("x-sourcemap");
    const hh = (hashThirdParty || isFirstParty(s.host, siteApex)) ? await scriptHash(buf, text) : null;
    return { ...s, size: buf.byteLength, hash: hh ? hh.hash : null, rawHash: hh && hh.canon ? hh.raw : null, text, map: map && !map.startsWith("data:") ? new URL(map, s.url).href : null };
  }));
}

// ---------- lookalikes ----------
const HOMO = { o: ["0"], "0": ["o"], l: ["1", "i"], i: ["l", "1"], "1": ["l", "i"], m: ["rn"], w: ["vv"], e: ["3"], g: ["q"], q: ["g"], u: ["v"], v: ["u"], d: ["cl"], a: ["4"], s: ["5"], b: ["6"] };
const LK_TLDS = ["com", "org", "io", "xyz", "app", "finance", "net", "co", "fi", "exchange", "pro", "cc", "top", "site", "online", "ai", "dev", "network", "money", "foundation", "claims", "info", "live", "us"];
const LK_AFFIX = ["-app", "-claim", "-airdrop", "-finance", "-dapp", "-defi", "-web3", "-official", "-rewards", "-protocol", "-v2", "-v3", "app-", "claim-", "get-", "my-"];
function lookalikes(site) {
  const { suffix, registrable } = pslSplit(site, false); if (!registrable) return [];
  const L = registrable.slice(0, -(suffix.length + 1)); const out = new Set();
  const add = (lab, tld = suffix) => { if (/^[a-z0-9]([a-z0-9-]*[a-z0-9])?$/.test(lab) && lab.length >= 2 && lab.length <= 63) out.add(lab + "." + tld); };
  for (let i = 0; i < L.length; i++) {
    if (L.length > 3) add(L.slice(0, i) + L.slice(i + 1));
    if (i < L.length - 1 && L[i] !== L[i + 1]) add(L.slice(0, i) + L[i + 1] + L[i] + L.slice(i + 2));
    for (const h of HOMO[L[i]] || []) add(L.slice(0, i) + h + L.slice(i + 1));
    add(L.slice(0, i + 1) + L[i] + L.slice(i + 1));
    if (i > 0 && L[i] !== "-" && L[i - 1] !== "-") add(L.slice(0, i) + "-" + L.slice(i));
  }
  L.replace(/rn/g, (x, i) => add(L.slice(0, i) + "m" + L.slice(i + 2)));
  L.replace(/vv/g, (x, i) => add(L.slice(0, i) + "w" + L.slice(i + 2)));
  for (const a of LK_AFFIX) { const lab = a.startsWith("-") ? L + a : a + L; add(lab); add(lab, "com"); add(lab, "xyz"); }
  for (const t of LK_TLDS) if (t !== suffix) add(L, t);
  out.delete(registrable);
  // most likely first: other TLDs, affixes, homoglyphs; then edits
  const arr = [...out]; const score = v => (v.startsWith(L + ".") ? 0 : v.includes(L) ? 1 : 2);
  return arr.sort((a, b) => score(a) - score(b));
}
async function domainExists(name) {
  const v = await dq(name, "NS", { tries: 2, resolvers: ["cloudflare", "google"] });
  if (!v) return null;
  if (v.Status === 3) return false;
  if (v.Status === 2) return true; // SERVFAIL: the TLD delegates it (registered), but its own DNS is broken
  if (v.Status === 0 && ((v.Answer || []).some(a => a.type === 2) || (v.Authority || []).some(a => a.type === 6 && String(a.name).replace(/\.$/, "") === name))) return true;
  if (v.Status === 0) { const a = await dq(name, "A", { tries: 1, resolvers: ["cloudflare"] }); return !!(a && (a.Answer || []).length); }
  return null;
}
let CS_LAST = null, CS_KEY = null;
async function certSpotter(domain, subs = false, maxPages = 6) {
  let url = `https://api.certspotter.com/v1/issuances?domain=${encodeURIComponent(domain)}${subs ? "&include_subdomains=true" : ""}&expand=dns_names&expand=issuer`;
  const all = []; let complete = false;
  for (let p = 0; p < maxPages; p++) {
    const page = await retry(async () => {
      const r = await tfetch(url, { headers: { "user-agent": UA, ...(CS_KEY ? { authorization: "Bearer " + CS_KEY } : {}) } }, 10000);
      if (!r.ok) { CS_LAST = `HTTP ${r.status} retry-after=${r.headers.get("retry-after")} ${(await r.text()).slice(0, 120)}`; if (r.status === 429) { const ra = +(r.headers.get("retry-after") || 0); if (ra && ra <= 4) await sleep(ra * 1000); } throw new Error("cs " + r.status); }
      const j = await r.json(); if (!Array.isArray(j)) return null;
      const next = ((r.headers.get("link") || "").match(/<([^>]+)>;\s*rel="next"/) || [])[1];
      return { j, next };
    }, 2, 800);
    if (!page) return p === 0 ? null : Object.assign(all, { complete: false });
    all.push(...page.j);
    if (!page.next || !page.j.length) { complete = true; break; }
    url = (page.next.startsWith("http") ? page.next : "https://api.certspotter.com" + page.next).replace("certspotter.com/issuances", "certspotter.com/v1/issuances");
  }
  all.complete = complete; return all;
}
async function crtsh(domain) {
  return retry(async () => {
    const r = await tfetch(`https://crt.sh/?q=${encodeURIComponent(domain)}&output=json&exclude=expired`, { headers: { "user-agent": UA } }, 15000);
    if (!r.ok) throw new Error("crt " + r.status);
    const t = await r.text(); if (t.length > 3000000) return null;
    const j = JSON.parse(t);
    return j.map(c => ({ id: String(c.id), not_before: c.not_before + "Z", issuer: { friendly_name: ((c.issuer_name || "").match(/O=([^,]+)/) || [])[1]?.replace(/"/g, "") || c.issuer_name, name: c.issuer_name }, dns_names: (c.name_value || "").split("\n"), serial: c.serial_number }));
  }, 1, 0);
}
async function certs(domain, subs) {
  const a = await certSpotter(domain, subs); if (a) return { src: "Cert Spotter (SSLMate)", complete: a.complete, list: a.map(c => ({ ...c, issuer: c.issuer || {} })) };
  const b = await crtsh(subs ? "%." + domain : domain); if (b) return { src: "crt.sh", complete: true, list: b };
  return null;
}
// ===== unhijack scanner checks (v2): every result verified from a source, or "unverified" (never scored) =====
const ATTACK = {
  "reg-lock": "Attacker phishes or social-engineers your registrar account (or its support desk), swaps nameservers, serves a cloned dapp.",
  "xfer-lock": "Attacker with registrar access (or a forged auth code) transfers the domain to a registrar they control.",
  "expiry": "Domain lapses; anyone can re-register it and serve a drainer on your exact URL.",
  "dnssec": "Without DNSSEC, forged DNS answers (cache poisoning, compromised resolver) can send users to an attacker's server.",
  "caa": "With brief DNS control, any CA will issue the attacker a valid HTTPS cert for your domain, so the clone shows a padlock.",
  "ns-agree": "Different resolvers returning different nameservers is what a hijack looks like while it propagates.",
  "dns-consistency": "One resolver handing out IPs on an unrelated network is a sign of poisoning or a partial takeover.",
  "ns-diversity": "If your single DNS provider is compromised or down, every user is affected at once.",
  "hsts": "Without HSTS a first visit can be downgraded to HTTP on hostile Wi-Fi and rewritten in transit.",
  "csp": "Without a script allowlist, any injected script (via CDN, vendor or edge worker) can run and request signatures.",
  "sri": "A compromised vendor CDN file runs inside your page with full access to the wallet connection.",
  "drainer": "Drainer code in your bundle asks users to sign approvals or permits that empty their wallets.",
  "secrets": "Keys shipped in public JS let anyone call the service as you, and some can change your infrastructure.",
  "sourcemaps": "Public source maps hand attackers your full source, making a pixel-perfect clone and bug hunting easy.",
  "sectxt": "Researchers who spot a live hijack have no fast, verified way to reach you.",
  "dmarc": "Scammers send 'urgent migration' or 'claim' emails from your exact domain that pass inbox checks.",
  "spf": "Without SPF, receivers can't tell your mail servers from a spoofer's.",
  "mm": "Users see a red warning screen or, if never listed, a phishing clone of you may not be flagged fast.",
  "takeover": "A subdomain whose CNAME points to an unclaimed service can be claimed by an attacker and serve a drainer on your domain.",
  "lookalikes": "Lookalike domains with fresh certificates are used in ads, DMs and replies to send your users to a drainer.",
  "ct": "New certificates you didn't request are an early warning that someone controls your DNS.",
  "reglock-offer": "If your registrar can't apply Registry Lock, a single registrar account compromise is enough to move your NS.",
};
const INCIDENT_OF = { "reg-lock": "galxe23", "xfer-lock": "squarespace24", "ns-agree": "balancer23", "ns-diversity": "curve22", "dnssec": "curve22", "drainer": "balancer23", "sri": "ledger23", "csp": "badger21", "reglock-offer": "squarespace24", "secrets": "badger21" };
const RISK = { drainer: 100, "reg-lock": 90, "ns-agree": 88, "xfer-lock": 85, takeover: 80, secrets: 78, "dns-consistency": 75, dnssec: 70, sri: 65, expiry: 64, csp: 55, caa: 50, mm: 48, lookalikes: 45, hsts: 40, "reglock-offer": 38, dmarc: 30, spf: 20, "ns-diversity": 18, sourcemaps: 12, sectxt: 8, ct: 5 };
function mk(id, title, weight, state, detail, fix, evidence, extra = {}) {
  const inc = INCIDENT_OF[id] && (state === "fail" || state === "warn") ? INCIDENTS[INCIDENT_OF[id]] : null;
  return { id, title, weight, state, detail, fix: fix || "", evidence: evidence || "", attack: ATTACK[id] || "", incident: inc, risk: RISK[id] || 0, ...extra };
}
const unv = (id, title, weight, why, evidence) => mk(id, title, weight, "unverified", `Source temporarily unreachable (${why}). Retrying.`, "", evidence || "");

// ---------- provider-tailored fix text ----------
function fixFor(id, ctx) {
  const reg = ctx.registrarKey, regName = ctx.registrar || "your registrar", dns = ctx.dnsProvider, host = ctx.hostProvider;
  switch (id) {
    case "reg-lock":
      if (REGLOCK_OFFER[reg]) return `${REGLOCK_OFFER[reg]} Ask your account team to enable it for ${ctx.root}, with an out-of-band verification contact and a named list of who may request changes.`;
      return `${regName} is not known to offer Registry Lock. Move ${ctx.root} to a registrar that does (MarkMonitor, CSC, Com Laude, Safenames, Cloudflare Enterprise) and request it there. Until then: hardware-key 2FA on the registrar account, a dedicated unlisted login email, and remove old users.`;
    case "xfer-lock":
      return ({ godaddy: "GoDaddy: Domain Portfolio > select the domain > Domain Settings > turn Domain Lock on.", namecheap: "Namecheap: Domain List > Manage > toggle Domain Lock on.", cloudflare: "Cloudflare Registrar: Domain Registration > Manage > Configuration > make sure Transfer Lock is on.", squarespace: "Squarespace: Domains > your domain > Registration settings > turn Domain lock on. Also enable 2FA: migrated Google Domains accounts were hijacked without it.", aws: "Route 53: Registered domains > your domain > Actions > Turn on transfer lock.", porkbun: "Porkbun: Domain Management > Details > Transfer Lock on." })[reg] || `At ${regName}: turn on Transfer Lock (status clientTransferProhibited) and keep the auth/EPP code private.`;
    case "dnssec":
      return ({ "Cloudflare": "Cloudflare: DNS > Settings > Enable DNSSEC, then add the DS record it shows at your registrar (automatic if Cloudflare is also the registrar).", "AWS Route 53": "Route 53: Hosted zones > your zone > DNSSEC signing > Enable (creates a KMS key), then add the DS record at the registrar.", "GoDaddy": "GoDaddy: Domain Settings > DNS > DNSSEC (requires Premium DNS), then confirm the DS is published.", "Namecheap": "Namecheap BasicDNS: Domain List > Manage > Advanced DNS > DNSSEC > toggle on.", "Squarespace / Google": "Squarespace Domains: DNS > DNSSEC > enable.", "NS1": "NS1: Zone > DNSSEC > enable, then publish the DS at your registrar." })[dns] || "Enable DNSSEC signing at your DNS provider, then add the DS record at your registrar. Verify with: dig +dnssec SOA <domain> @1.1.1.1 (look for the ad flag).";
    case "dnssec-broken": return "Your DS record at the registry doesn't match the keys your zone signs with, so validating resolvers return SERVFAIL. Remove the stale DS at the registrar or re-publish the current one, then re-check.";
    case "caa": {
      const cas = ctx.cas && ctx.cas.length ? ctx.cas : ["letsencrypt.org"];
      const recsTxt = cas.map(c => `0 issue "${c}"`).join(", ");
      return (dns === "Cloudflare" ? "Cloudflare: DNS > Records > Add record > type CAA. " : dns === "AWS Route 53" ? "Route 53: Hosted zone > Create record > type CAA. " : "At your DNS provider add CAA records: ") + `${recsTxt}, plus 0 iodef "mailto:security@${ctx.site}".` + (dns === "Cloudflare" ? " Cloudflare automatically adds the CAs it needs for Universal SSL once any CAA record exists." : "");
    }
    case "hsts":
      return ({ Cloudflare: "Cloudflare: SSL/TLS > Edge Certificates > HTTP Strict Transport Security (HSTS) > Enable, max-age 12 months, include subdomains.", Vercel: "Vercel: add a Strict-Transport-Security header in vercel.json headers (Vercel's default max-age is short).", Netlify: "Netlify: add Strict-Transport-Security in _headers or netlify.toml.", "AWS CloudFront": "CloudFront: Response headers policy > Security headers > Strict-Transport-Security." })[host] || "Send: Strict-Transport-Security: max-age=63072000; includeSubDomains; preload";
    case "csp": return "Add a Content-Security-Policy with script-src limited to your own origin and the exact vendors you load (no '*' or 'unsafe-inline'); start in Report-Only to avoid breakage.";
    case "sri": return "Pin each versioned vendor file with integrity=\"sha384-…\" crossorigin=\"anonymous\", or self-host it so changes go through your own deploy.";
    case "drainer": return "Treat as an incident now: put the frontend in maintenance, find where this code came from (deploy, CDN, vendor, edge worker), rotate deploy and CDN credentials, and tell users to revoke approvals at revoke.cash.";
    case "secrets": return "Rotate the exposed key immediately and move the call server-side. Check the provider's logs for use you don't recognize.";
    case "sourcemaps": return "Stop publishing .map files in production (Vite: build.sourcemap=false; Next.js: productionBrowserSourceMaps=false) or serve them only to your error tracker.";
    case "sectxt": return `Publish https://${ctx.site}/.well-known/security.txt with Contact: (email or form), Expires:, and a Telegram/Signal handle for urgent hijack reports.`;
    case "dmarc": return `Publish TXT _dmarc.${ctx.site}: "v=DMARC1; p=reject; rua=mailto:dmarc@${ctx.site}" (start with p=quarantine if you send mail through many services).`;
    case "spf": return `Publish TXT at ${ctx.site}: "v=spf1 include:<your mail provider> -all", or "v=spf1 -all" if the domain sends no mail.`;
    case "ns-agree": return "Confirm at your registrar that the nameservers listed are yours. If you didn't start a change, treat it as an active hijack: lock the registrar account, restore NS, warn users.";
    case "ns-diversity": return "Consider a secondary DNS provider (or a backup domain on a different provider, as Curve did) so one provider compromise or outage doesn't take everything.";
    case "mm": return "If this is a false positive, file a dispute at github.com/MetaMask/eth-phishing-detect.";
    case "takeover": return "Delete the dangling CNAME now, or re-claim the resource on that service before someone else does.";
    case "lookalikes": return "Report active phishing ones to MetaMask (eth-phishing-detect) and SEAL 911; register the closest unregistered variants defensively.";
    case "expiry": return `Turn on auto-renew at ${regName} and renew for several years; keep the billing card current.`;
    case "reglock-offer": return fixFor("reg-lock", ctx);
  }
  return "";
}

// ---------- part: registry ----------
async function partReg(d, env) {
  const info = await registryInfo(d, env);
  const ctx = { root: info.root, site: apex(d), registrar: info.registrar, registrarKey: registrarKey(info.registrar) };
  const checks = [];
  if (info.sharedSuffix) {
    const ev = `${info.site} is registered under the shared suffix ${info.suffix} (Public Suffix List, private section). Registry status belongs to the suffix owner (${info.root}), not you.`;
    checks.push(mk("reg-lock", "Registry lock", 0, "info", `Not applicable: ${info.site} sits under shared suffix ${info.suffix}; the suffix operator controls the registry record.`, "Ask the suffix operator about their account security, or move to a domain you register directly.", ev));
    checks.push(mk("xfer-lock", "Transfer lock", 0, "info", "Not applicable under a shared suffix.", "", ev));
    checks.push(mk("expiry", "Domain expiry", 0, "info", "Not applicable under a shared suffix; check the operator's renewal terms.", "", ev));
    return { checks, meta: { root: info.root, shared: info.suffix } };
  }
  if (info.error) { ["reg-lock|Registry lock|15", "xfer-lock|Transfer lock|10", "expiry|Domain expiry|10"].forEach(s => { const [i, t, w] = s.split("|"); checks.push(unv(i, t, +w, info.error)); }); return { checks, meta: { root: info.root }, retry: true }; }
  if (info.notFound) { checks.push(mk("expiry", "Domain registration", 10, "fail", `${info.root} is not registered according to ${info.source}.`, "Register it now before someone else does.", info.source)); return { checks, meta: { root: info.root } }; }
  const st = info.status; const evid = `${info.source}\nstatus: ${st.join(", ") || "(none published)"}${info.expiry ? "\nexpiry: " + info.expiry : ""}${info.registrar ? "\nregistrar: " + info.registrar : ""}${info.raw ? "\n" + info.raw : ""}`;
  if (!st.length) {
    checks.push(mk("reg-lock", "Registry lock", 0, "info", `The ${info.root.split(".").pop()} registry publishes no EPP status codes, so lock state can't be read publicly.`, "Ask your registrar in writing whether Registry Lock and transfer lock are active.", evid));
    checks.push(mk("xfer-lock", "Transfer lock", 0, "info", "This registry publishes no status codes.", fixFor("xfer-lock", ctx), evid));
  } else {
    const regLock = st.includes("servertransferprohibited") && st.includes("serverupdateprohibited");
    checks.push(mk("reg-lock", "Registry lock", 15, regLock ? "pass" : "warn",
      regLock ? `Registry-level lock is on (serverUpdateProhibited + serverTransferProhibited${st.includes("serverdeleteprohibited") ? " + serverDeleteProhibited" : ""}). Nameserver changes need an out-of-band request at the registry.` : "No registry lock. Anyone who gets into your registrar account, or talks its support desk into a reset, can move nameservers in minutes.",
      fixFor("reg-lock", ctx), evid));
    const xfer = st.includes("clienttransferprohibited") || st.includes("servertransferprohibited");
    const cc = info.root.split(".").pop().length === 2 && !["io", "co", "me", "cc", "tv", "ai", "sh", "ac", "gg"].includes(info.root.split(".").pop());
    checks.push(mk("xfer-lock", "Transfer lock", 10, xfer ? "pass" : cc ? "warn" : "fail", xfer ? `Transfer lock is on (${st.filter(s => /transferprohibited/.test(s)).join(", ")}).` : cc ? `No transfer-lock status at the .${info.root.split(".").pop()} registry (status: ${st.join(", ")}). ${info.root.endsWith(".fi") ? "A .fi transfer also needs the holder's transfer key, so registrar access or that key is enough to move it." : "Ask your registrar whether a lock is available for this TLD."}` : `No transfer lock at the registry (status: ${st.join(", ")}): with registrar access or the auth code, the domain can be moved away immediately.`, fixFor("xfer-lock", ctx), evid));
  }
  if (info.expiry) {
    const days = Math.floor((Date.parse(info.expiry) - Date.now()) / 864e5);
    checks.push(mk("expiry", "Domain expiry", 10, days < 30 ? "fail" : days < 60 ? "warn" : "pass", `Expires in ${days} days (${info.expiry.slice(0, 10)}).`, fixFor("expiry", ctx), evid));
  } else checks.push(mk("expiry", "Domain expiry", 0, "info", "The registry doesn't publish an expiry date for this domain.", fixFor("expiry", ctx), evid));
  if (st.length && !(st.includes("servertransferprohibited") && st.includes("serverupdateprohibited"))) {
    const offer = REGLOCK_OFFER[ctx.registrarKey];
    checks.push(mk("reglock-offer", "Can your registrar lock it?", 0, offer ? "info" : "warn", offer ? `${info.registrar}: ${offer}` : `${info.registrar || "Your registrar"} is not on our list of registrars known to offer Registry Lock.`, fixFor("reg-lock", ctx), `registrar: ${info.registrar || "unknown"}`));
  }
  return { checks, meta: { root: info.root, registrar: info.registrar, registrarKey: ctx.registrarKey } };
}

// ---------- part: DNS ----------
async function zoneOf(host, site) {
  if (host !== site) { const v = await dq(host, "NS"); if (v && recs(v, "NS").length && (v.Answer || []).some(a => a.type === 2 && a.name.replace(/\.$/, "") === host)) return host; }
  return site;
}
async function partDNS(d) {
  const site = apex(d); const zone = await zoneOf(d, site); const checks = [];
  const [nsMulti, aMulti, ds, caaChain, dmarc, spfTxt] = await Promise.all([
    multiResolve(zone, ["NS"]), multiResolve(d, ["A"]), dq(zone, "DS", { dnssec: true }),
    (async () => { const names = []; let n = d; while (true) { names.push(n); if (n === site || !n.includes(".")) break; n = n.slice(n.indexOf(".") + 1); } for (const nm of names) { const v = await dq(nm, "CAA"); if (!v) return { error: true, at: nm }; const c = recs(v, "CAA"); if (c.length) return { at: nm, recs: (v.Answer || []).filter(a => a.type === 257).map(a => a.data) }; } return { at: names.join(", "), recs: [] }; })(),
    dq("_dmarc." + site, "TXT"), dq(site, "TXT"),
  ]);
  // NS agreement
  const answered = Object.entries(nsMulti).filter(([, v]) => v.NS && v.NS.status === 0 && v.NS.data.length);
  const nsEvid = Object.entries(nsMulti).map(([r, v]) => `${RESOLVERS[r].label}: ${v.NS ? (v.NS.data.join(", ") || "(empty, status " + v.NS.status + ")") : "unreachable"}`).join("\n");
  const ctx = { site, zone, dnsProvider: null };
  if (!answered.length) checks.push(unv("ns-agree", "Nameservers (5 resolvers)", 5, "no resolver answered", nsEvid));
  else {
    const sets = [...new Set(answered.map(([, v]) => v.NS.data.join(",")))]; const ns = answered[0][1].NS.data;
    ctx.dnsProvider = dnsProvider(ns);
    if (sets.length === 1) checks.push(mk("ns-agree", "Nameservers (5 resolvers)", 5, ns.length >= 2 ? "pass" : "warn", `${answered.length} independent resolvers agree: ${ns.join(", ")}${ctx.dnsProvider ? ` (${ctx.dnsProvider})` : ""}.${ns.length < 2 ? " Only one nameserver." : ""}`, fixFor("ns-agree", ctx), nsEvid));
    else checks.push(mk("ns-agree", "Nameservers (5 resolvers)", 5, "warn", `Resolvers disagree on your nameservers (${sets.length} different answers). Normal for a few hours after you change NS; otherwise a hijack signal.`, fixFor("ns-agree", ctx), nsEvid));
    const provs = nsProviderSet(ns);
    checks.push(mk("ns-diversity", "DNS provider diversity", 0, "info", provs.length > 1 ? `Nameservers span ${provs.length} providers (${provs.join(", ")}).` : `All nameservers are on one provider (${provs[0]}). Common, but a single point of compromise.`, fixFor("ns-diversity", ctx), `NS: ${ns.join(", ")}`));
  }
  // A consistency w/ ASN
  const aAns = Object.entries(aMulti).filter(([, v]) => v.A && v.A.status === 0);
  const aEvid = Object.entries(aMulti).map(([r, v]) => `${RESOLVERS[r].label}: ${v.A ? (v.A.data.join(", ") || "(no A)") : "unreachable"}`).join("\n");
  if (!aAns.length) checks.push(unv("dns-consistency", "DNS answers across resolvers", 5, "no resolver answered", aEvid));
  else {
    const allIps = [...new Set(aAns.flatMap(([, v]) => v.A.data))];
    const sets = [...new Set(aAns.map(([, v]) => v.A.data.join(",")))];
    if (!allIps.length) checks.push(mk("dns-consistency", "DNS answers across resolvers", 0, "info", `${d} has no A record on any resolver.`, "", aEvid));
    else if (sets.length === 1) checks.push(mk("dns-consistency", "DNS answers across resolvers", 5, "pass", `${aAns.length} resolvers return the same addresses.`, "", aEvid));
    else {
      const asn = {}; await Promise.all(allIps.slice(0, 8).map(async ip => asn[ip] = await asnOf(ip)));
      const per = aAns.map(([r, v]) => [r, new Set(v.A.data.map(ip => asn[ip]).filter(Boolean))]);
      const known = per.filter(([, s]) => s.size); const outliers = [];
      for (const [r, s] of known) for (const a of s) if (!known.some(([r2, s2]) => r2 !== r && s2.has(a))) outliers.push(`${RESOLVERS[r].label} → AS${a}`);
      const ev2 = aEvid + "\nASN: " + Object.entries(asn).map(([ip, a]) => `${ip}=AS${a || "?"}`).join(", ");
      if (!outliers.length) checks.push(mk("dns-consistency", "DNS answers across resolvers", 5, "pass", `Resolvers return different IPs, all on the same network(s) (AS${[...new Set(Object.values(asn).filter(Boolean))].join(", AS")}): normal CDN load balancing.`, "", ev2));
      else checks.push(mk("dns-consistency", "DNS answers across resolvers", 5, "warn", `A resolver returns addresses on a network the others don't: ${outliers.join("; ")}. Could be geo-routing across CDNs, or poisoning.`, "Check those IPs belong to your hosting/CDN. If not, treat as an active DNS attack.", ev2));
    }
  }
  // DNSSEC presence + chain
  if (!ds) checks.push(unv("dnssec", "DNSSEC", 10, "DS lookup failed"));
  else {
    const dsr = (ds.Answer || []).filter(a => a.type === 43).map(a => a.data);
    if (!dsr.length) checks.push(mk("dnssec", "DNSSEC", 10, "warn", "DNSSEC is off: no DS record at the parent zone. Forged DNS answers can't be detected by resolvers.", fixFor("dnssec", ctx), `DS ${zone} (${RESOLVERS[ds.src].label}): none, status ${ds.Status}`));
    else {
      const [c, g] = await Promise.all([dq(zone, "SOA", { dnssec: true, resolvers: ["cloudflare"] }), dq(zone, "SOA", { dnssec: true, resolvers: ["google"] })]);
      const ev = `DS ${zone}: ${dsr.join(" | ")}\nCloudflare SOA: status ${c?.Status ?? "?"} AD=${c?.AD}\nGoogle SOA: status ${g?.Status ?? "?"} AD=${g?.AD}`;
      if ((c && c.AD) || (g && g.AD)) checks.push(mk("dnssec", "DNSSEC", 10, "pass", "DNSSEC is on and the chain validates (validating resolvers set the AD flag).", "", ev));
      else if ((c && c.Status === 2) && (g && g.Status === 2)) checks.push(mk("dnssec", "DNSSEC", 10, "fail", "DNSSEC is broken: DS is published but validation fails, so validating resolvers can't reach your domain.", fixFor("dnssec-broken", ctx), ev));
      else if (!c && !g) checks.push(unv("dnssec", "DNSSEC", 10, "validation check failed", ev));
      else checks.push(mk("dnssec", "DNSSEC", 10, "warn", "A DS record exists but validating resolvers don't mark answers as authenticated.", fixFor("dnssec-broken", ctx), ev));
    }
  }
  // CAA
  if (caaChain.error) checks.push(unv("caa", "CAA record", 8, "CAA lookup failed"));
  else checks.push(mk("caa", "CAA record", 8, caaChain.recs.length ? "pass" : "warn", caaChain.recs.length ? `Only these CAs may issue: ${caaChain.recs.join(" · ")}` : "No CAA record. Any certificate authority may issue a valid cert for your domain.", fixFor("caa", ctx), caaChain.recs.length ? `CAA at ${caaChain.at}: ${caaChain.recs.join(" | ")}` : `No CAA at: ${caaChain.at}`));
  // DMARC
  if (!dmarc) checks.push(unv("dmarc", "Email spoofing (DMARC)", 5, "TXT lookup failed"));
  else {
    const dm = recs(dmarc, "TXT").map(t => t.replace(/"\s*"/g, "").replace(/"/g, "")).find(t => /^v=DMARC1/i.test(t));
    const pol = dm ? ((dm.match(/(?:^|;)\s*p=(\w+)/i) || [])[1] || "").toLowerCase() : null;
    checks.push(mk("dmarc", "Email spoofing (DMARC)", 5, pol === "reject" || pol === "quarantine" ? "pass" : "warn", dm ? `DMARC policy p=${pol || "(missing)"}${pol === "none" ? ": monitoring only, spoofed mail still delivered." : "."}` : "No DMARC record: mail spoofing your exact domain isn't rejected.", fixFor("dmarc", ctx), `_dmarc.${site} TXT: ${dm || "(none)"}`));
  }
  if (!spfTxt) checks.push(unv("spf", "SPF", 3, "TXT lookup failed"));
  else {
    const spfs = recs(spfTxt, "TXT").map(t => t.replace(/"\s*"/g, "").replace(/"/g, "")).filter(t => /^v=spf1/i.test(t));
    const s = spfs[0]; const all = s ? ((s.match(/([-~?+])all\b/) || [])[1] || (/redirect=/.test(s) ? "redirect" : null)) : null;
    checks.push(mk("spf", "SPF", 3, spfs.length > 1 ? "warn" : !s ? "warn" : all === "-" || all === "~" || all === "redirect" ? "pass" : "warn",
      spfs.length > 1 ? "Multiple SPF records: receivers treat this as a permanent error." : !s ? "No SPF record." : all === "-" ? "SPF ends in -all (strict)." : all === "~" ? "SPF ends in ~all (soft fail; fine with DMARC enforcement)." : all === "redirect" ? "SPF delegates via redirect=." : `SPF ends in ${all || "no all"}${all === "+" ? " (allows anyone!)" : ""}.`, fixFor("spf", ctx), `${site} TXT: ${spfs.join(" | ") || "(no v=spf1)"}`));
  }
  return { checks, meta: { zone, dnsProvider: ctx.dnsProvider } };
}

// ---------- part: web ----------
const STATIC_CDN = /(^|\.)(cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|code\.jquery\.com|ajax\.googleapis\.com|cdn\.skypack\.dev|esm\.sh|stackpath\.bootstrapcdn\.com|maxcdn\.bootstrapcdn\.com|cdn\.ethers\.io)$/;
function hostProvider(h) { if (!h) return null; if (h.get("cf-ray")) return "Cloudflare"; if (h.get("x-vercel-id")) return "Vercel"; if (h.get("x-nf-request-id")) return "Netlify"; if (h.get("x-amz-cf-id")) return "AWS CloudFront"; if (/github\.com/i.test(h.get("server") || "")) return "GitHub Pages"; if (h.get("x-goog-generation") || /Google Frontend/i.test(h.get("server") || "")) return "Google Cloud"; if (/fastly/i.test(h.get("via") || "") || h.get("x-served-by")) return "Fastly"; return null; }
let MM_CACHE = null; const MM_TTL = 10 * 60 * 1000, MM_STALE_MAX = 60 * 60 * 1000;
async function checkMM(d, ctx) {
  try {
    let lists = MM_CACHE && Date.now() - MM_CACHE.at < MM_TTL ? MM_CACHE : null;
    if (!lists) {
      const j = await retry(async () => { const f = await tfetch("https://raw.githubusercontent.com/MetaMask/eth-phishing-detect/main/src/config.json", {}, 12000); return f.ok ? f.json() : null; }, 2, 500);
      if (j) lists = MM_CACHE = { at: Date.now(), bl: new Set(j.blacklist || []), wl: new Set(j.whitelist || []) };
      else if (MM_CACHE && Date.now() - MM_CACHE.at < MM_STALE_MAX) lists = MM_CACHE;
      else return { error: true };
    }
    const bl = lists.bl, wl = lists.wl;
    const names = [...new Set([d, apex(d), "www." + apex(d)])];
    return { listed: names.some(n => bl.has(n)) && !names.some(n => wl.has(n)), hit: names.filter(n => bl.has(n)) };
  } catch { return { error: true }; }
}
async function partWeb(d) {
  const site = apex(d); const checks = [];
  const [home, mm, sec] = await Promise.all([fetchHome(d), checkMM(d), (async () => {
    for (const h of [site, d]) { const r = await retry(async () => { const x = await tfetch(`https://${h}/.well-known/security.txt`, { headers: { "user-agent": UA }, redirect: "follow" }, 8000); return x; }, 2, 400); if (r && r.ok) { const t = (await r.text()).slice(0, 4000); if (/^\s*contact\s*:/mi.test(t) && !/<html/i.test(t)) return { ok: true, url: r.url, t: t.split("\n").filter(l => /^(contact|expires|policy)/i.test(l)).slice(0, 4).join("\n") }; } else if (!r) return null; }
    return { ok: false };
  })()]);
  if (mm.error) checks.push(unv("mm", "Wallet blocklist (MetaMask)", 10, "list download failed"));
  else checks.push(mk("mm", "Wallet blocklist (MetaMask)", 10, mm.listed ? "fail" : "pass", mm.listed ? "Your domain is on MetaMask's phishing blocklist. Users see a red warning screen." : "Not on MetaMask's phishing blocklist.", fixFor("mm", {}), mm.listed ? `listed: ${mm.hit.join(", ")}` : `checked ${[...new Set([d, site, "www." + site])].join(", ")} against eth-phishing-detect config.json`));
  if (sec === null) checks.push(unv("sectxt", "security.txt", 2, "request failed"));
  else checks.push(mk("sectxt", "security.txt", 2, sec.ok ? "pass" : "warn", sec.ok ? "security.txt is published with a contact." : "No security.txt: researchers who spot a hijack can't reach you fast.", fixFor("sectxt", { site }), sec.ok ? `${sec.url}\n${sec.t}` : `GET https://${site}/.well-known/security.txt: no Contact: field`));
  if (!home.ok) {
    for (const [i, t, w] of [["hsts", "HSTS", 8], ["csp", "Content Security Policy", 6], ["sri", "Third-party scripts", 8], ["drainer", "Drainer code scan", 20], ["secrets", "Secrets in JavaScript", 10]]) checks.push(unv(i, t, w, home.error || "site unreachable"));
    return { checks, meta: {}, retry: true };
  }
  const h = home.headers; const hp = hostProvider(h); const ctx = { site, hostProvider: hp };
  const finalHost = new URL(home.url).hostname;
  const hdrEv = (n) => `GET https://${home.host}/ → HTTP ${home.status} (${home.url})\n${n}: ${h.get(n) || "(absent)"}`;
  const hsts = h.get("strict-transport-security") || ""; const maxAge = +((hsts.match(/max-age=\s*"?(\d+)/i) || [])[1] || 0);
  checks.push(mk("hsts", "HSTS", 8, maxAge >= 15552000 ? "pass" : "warn", hsts ? (maxAge >= 15552000 ? `HSTS on, max-age ${Math.round(maxAge / 86400)} days${/includesubdomains/i.test(hsts) ? ", includes subdomains" : ""}.` : `HSTS max-age is only ${Math.round(maxAge / 86400)} days (recommend ≥ 180).`) : "No HSTS header. First visits can be downgraded to HTTP.", fixFor("hsts", ctx), hdrEv("strict-transport-security")));
  const cspH = h.get("content-security-policy"); const cspMeta = (home.html.match(/<meta[^>]+http-equiv=["']content-security-policy["'][^>]*content=["']([^"']+)["']/i) || [])[1];
  const csp = cspH || cspMeta;
  if (!csp) checks.push(mk("csp", "Content Security Policy", 6, "warn", "No CSP (header or meta). Injected scripts can load from anywhere and send signatures out.", fixFor("csp", ctx), hdrEv("content-security-policy") + (h.get("content-security-policy-report-only") ? `\nreport-only: ${h.get("content-security-policy-report-only").slice(0, 200)}` : "")));
  else {
    const sm = csp.match(/(?:^|;)\s*script-src\s+([^;]+)/i) || csp.match(/(?:^|;)\s*default-src\s+([^;]+)/i);
    const strong = sm && !/(^|\s)(\*|https:|http:)(\s|$)/.test(sm[1]) && (!/'unsafe-inline'/.test(sm[1]) || /'nonce-|'sha(256|384|512)-|'strict-dynamic'/.test(sm[1]));
    checks.push(mk("csp", "Content Security Policy", 6, strong ? "pass" : "info", strong ? "CSP restricts where scripts may load from." : sm ? "CSP is set but its script rules are broad ('*', https: or unsafe-inline without nonces), so it limits little." : "CSP is set but has no script-src/default-src.", strong ? "" : fixFor("csp", ctx), `${cspH ? "header" : "meta"}: ${csp.slice(0, 400)}`));
  }
  const list = scriptSrcs(home.html, home.url);
  const tp = list.filter(s => !isFirstParty(s.host, site) && s.host !== "challenges.cloudflare.com");
  const cdnNoSri = tp.filter(s => STATIC_CDN.test(s.host) && !s.sri);
  const tpEv = tp.length ? tp.map(s => `${s.url}${s.sri ? " [integrity]" : ""}`).join("\n") : "no <script src> outside " + site;
  checks.push(mk("sri", "Third-party scripts", 8, !tp.length ? "pass" : cdnNoSri.length ? "warn" : "info",
    !tp.length ? "No scripts loaded from outside your domain on the landing page." : cdnNoSri.length ? `${cdnNoSri.length} script(s) from public CDNs without Subresource Integrity: ${[...new Set(cdnNoSri.map(s => s.host))].join(", ")}. If that file changes, it runs in your page.` : `${tp.length} vendor script(s): ${[...new Set(tp.map(s => s.host))].join(", ")}. These are dynamic vendor files (SRI not applicable); they still run with full page access.`,
    fixFor("sri", ctx), tpEv));
  // drainer + secrets + source maps
  const scripts = await fetchScripts(list.filter(s => s.host !== "challenges.cloudflare.com"), site, 7, false);
  const inline = inlineScripts(home.html);
  let findings = scanJS(inline, "inline <script> on " + finalHost, site), secrets = scanSecrets(inline, "inline");
  let bytes = inline.length, okN = 0; const failed = [];
  for (const s of scripts) { if (s.error) { failed.push(s.url); continue; } okN++; bytes += s.size; findings = findings.concat(scanJS(s.text, s.url, site)); secrets = secrets.concat(scanSecrets(s.text, s.url)); }
  const strong = findings.filter(f => f.level === "strong"), med = findings.filter(f => f.level === "medium");
  const scanned = `Scanned homepage + ${okN}/${scripts.length} script bundles (${Math.round(bytes / 1024)} KB)${failed.length ? `; couldn't fetch: ${failed.join(", ")}` : ""}.`;
  const fEv = findings.map(f => `[${f.level}] ${f.detail}\n  in ${f.where}\n  …${f.sample}…`).join("\n") || scanned;
  if (strong.length) checks.push(mk("drainer", "Drainer code scan", 20, "fail", `Strong drainer signal: ${strong.map(f => f.detail).join("; ")}. ${scanned}`, fixFor("drainer", ctx), fEv));
  else if (scripts.length && !okN && !inline.length) checks.push(unv("drainer", "Drainer code scan", 20, "bundles unreachable", fEv));
  else checks.push(mk("drainer", "Drainer code scan", 20, med.length ? "info" : "pass", med.length ? `No known drainer signatures. Worth a look: ${med.map(f => f.detail).join("; ")}. ${scanned}` : `No drainer signatures (named kits, hardcoded unlimited approvals to unknown spenders, hidden loaders). ${scanned}`, med.length ? "Confirm these are expected (e.g. a known RPC or chat vendor)." : "", fEv));
  checks.push(mk("secrets", "Secrets in JavaScript", 10, secrets.length ? "fail" : "pass", secrets.length ? `High-confidence secret(s) shipped to every visitor: ${secrets.map(s => `${s.label} ${s.value}`).join("; ")}.` : "No high-confidence secrets (cloud keys, private keys, live API secrets) in the scanned code.", secrets.length ? fixFor("secrets", ctx) : "", secrets.length ? secrets.map(s => `${s.label}: ${s.value} in ${s.where}`).join("\n") : scanned));
  const mapUrl = scripts.find(s => s.map && isFirstParty(new URL(s.map).hostname, site))?.map;
  if (!mapUrl) checks.push(mk("sourcemaps", "Public source maps", 2, "pass", "Bundles don't reference public source maps.", "", scanned));
  else {
    const r = await retry(async () => tfetch(mapUrl, { headers: { "user-agent": UA, range: "bytes=0-2047" } }, 8000), 2, 400);
    if (!r) checks.push(unv("sourcemaps", "Public source maps", 2, "map request failed", mapUrl));
    else { const t = (await r.text()).slice(0, 2048); const exp = (r.status === 200 || r.status === 206) && /"(sources|mappings)"\s*:/.test(t); checks.push(mk("sourcemaps", "Public source maps", 2, exp ? "warn" : "pass", exp ? "Source maps are public: your full frontend source is downloadable." : "Source map is referenced but not served publicly.", exp ? fixFor("sourcemaps", ctx) : "", `GET ${mapUrl} → HTTP ${r.status}${exp ? " (JSON with sources/mappings)" : ""}`)); }
  }
  return { checks, meta: { hostProvider: hp, finalUrl: home.url } };
}

// ---------- part: ext (CT, takeover, lookalikes) ----------
const TAKEOVER = [[/\.github\.io$/, "GitHub Pages"], [/\.herokuapp\.com$|\.herokudns\.com$/, "Heroku"], [/\.s3[.-][a-z0-9-]*\.?amazonaws\.com$|\.s3\.amazonaws\.com$/, "AWS S3"], [/\.azurewebsites\.net$|\.cloudapp\.net$|\.cloudapp\.azure\.com$|\.trafficmanager\.net$|\.blob\.core\.windows\.net$|\.azureedge\.net$/, "Azure"], [/\.netlify\.(app|com)$/, "Netlify"], [/\.vercel\.app$|\.now\.sh$/, "Vercel"], [/\.readme\.io$/, "ReadMe"], [/\.gitbook\.io$/, "GitBook"], [/\.ghost\.io$/, "Ghost"], [/\.surge\.sh$/, "Surge"], [/\.fly\.dev$/, "Fly.io"], [/\.pages\.dev$/, "Cloudflare Pages"], [/\.webflow\.io$/, "Webflow"], [/\.zendesk\.com$/, "Zendesk"], [/\.myshopify\.com$/, "Shopify"], [/\.wpengine\.com$/, "WP Engine"], [/\.elasticbeanstalk\.com$/, "AWS Elastic Beanstalk"], [/\.cloudfront\.net$/, "CloudFront"]];
async function partExt(d, env) {
  const site = apex(d); const checks = [];
  const [ct, tk, lk] = await Promise.all([
    (async () => {
      const ck = "ct:" + site; if (env?.KV) { const hit = await env.KV.get(ck, "json"); if (hit) return hit; }
      let a = await certSpotter(site, true, 1); let res = a ? { src: "Cert Spotter (SSLMate)", complete: a.complete, list: a } : null;
      if (!res || !res.complete) { const b = await certSpotter(d, false, 2); if (b && b.complete) res = { src: "Cert Spotter (SSLMate)", complete: true, hostOnly: d, why: a ? "too many subdomain certs to list" : "subdomain search busy", list: b }; }
      if (!res) { const c = await crtsh(d); if (c) res = { src: "crt.sh", complete: true, hostOnly: d, crt: true, list: c }; }
      if (res && res.complete && !res.crt && env?.KV) { const slim = { ...res, why: res.why, list: res.list.map(x => ({ not_before: x.not_before, issuer: { friendly_name: x.issuer?.friendly_name || x.issuer?.name }, dns_names: (x.dns_names || []).slice(0, 3) })) }; await env.KV.put(ck, JSON.stringify(slim), { expirationTtl: 3600 }).catch(() => {}); return slim; }
      return res;
    })(),
    Promise.all(["www", "app", "docs", "api", "staging"].map(async sub => {
      const n = sub + "." + site; const v = await dq(n, "CNAME", { resolvers: ["cloudflare", "google"] });
      if (!v) return { n, error: true };
      const cn = recs(v, "CNAME"); if (!cn.length) return { n, cname: null };
      const target = cn[cn.length - 1]; const t = await dq(target, "A", { resolvers: ["cloudflare", "google"] });
      const t6 = t && t.Status === 3 ? t : null;
      const svc = (TAKEOVER.find(([re]) => re.test(target)) || [])[1] || null;
      return { n, cname: target, svc, nx: !!t6, tstatus: t?.Status };
    })),
    (async () => { const all = lookalikes(site); const L0 = pslSplit(site, false); const lab = site.slice(0, -(L0.suffix.length + 1)); const tl = all.filter(v => v.startsWith(lab + ".")), other = all.filter(v => !v.startsWith(lab + ".")); const vs = [...tl.slice(0, 4), ...other.filter(v => v.endsWith("." + L0.suffix)).slice(0, 4)]; const ex = await Promise.all(vs.map(async v => [v, await domainExists(v)])); return ex; })(),
  ]);
  // CT
  if (!ct) checks.push(unv("ct", "New certificates (30 days)", 0, "Cert Spotter and crt.sh unreachable"));
  else {
    const since = Date.now() - 30 * 864e5; const recent = ct.list.filter(c => Date.parse(c.not_before) > since);
    const iss = {}; recent.forEach(c => { const k = c.issuer?.friendly_name || c.issuer?.name || "unknown"; iss[k] = (iss[k] || 0) + 1; });
    if (!ct.complete) recent.partial = true;
    const ev = `${ct.src}: ${ct.complete ? "" : "first "}${ct.list.length} unexpired certs for ${ct.hostOnly ? ct.hostOnly + (ct.crt ? " (Cert Spotter unavailable)" : ` (${ct.why || "host only"})`) : site + " and subdomains"}\n` + recent.slice(0, 8).map(c => `${c.not_before.slice(0, 10)}  ${c.issuer?.friendly_name || c.issuer?.name}  ${(c.dns_names || []).slice(0, 3).join(", ")}`).join("\n");
    if ((!ct.complete || ct.crt) && !recent.length) checks.push(unv("ct", "New certificates (30 days)", 0, ct.crt ? "Cert Spotter busy; crt.sh can lag days behind, so an empty answer isn't trusted" : "too many certificates to page through", ev)); else {
    const scope = ct.hostOnly ? ct.hostOnly : site + " and its subdomains";
    checks.push(mk("ct", "New certificates (30 days)", 0, "info", !ct.complete ? `At least ${recent.length} new cert(s) in 30 days for ${scope}: ${Object.entries(iss).map(([k, v]) => `${k} (${v})`).join(", ")}.` : recent.length ? `${recent.length} new cert(s) in 30 days for ${scope}: ${Object.entries(iss).map(([k, v]) => `${k} (${v})`).join(", ")}. A CA you don't use here is an early hijack signal.` : `No new certificates in the last 30 days for ${scope}.`, "", ev, { cas: Object.keys(iss) })); }
  }
  // takeover
  const tkEv = tk.map(x => `${x.n}: ${x.error ? "lookup failed" : x.cname ? `CNAME ${x.cname}${x.nx ? " → NXDOMAIN" : ""}${x.svc ? ` (${x.svc})` : ""}` : "no CNAME"}`).join("\n");
  const dangling = tk.filter(x => x.cname && x.nx);
  if (tk.every(x => x.error)) checks.push(unv("takeover", "Subdomain takeover", 10, "DNS lookups failed", tkEv));
  else checks.push(mk("takeover", "Subdomain takeover", 10, dangling.some(x => x.svc) ? "fail" : dangling.length ? "warn" : "pass",
    dangling.length ? `Dangling CNAME: ${dangling.map(x => `${x.n} → ${x.cname}${x.svc ? ` (${x.svc}, claimable)` : ""}`).join("; ")}. The target doesn't exist.` : "No dangling CNAMEs on www, app, docs, api, staging.", dangling.length ? fixFor("takeover", {}) : "", tkEv));
  // lookalikes
  const reg = lk.filter(([, e]) => e === true).map(([v]) => v);
  let lkCerts = [];
  for (const v of reg.filter(x => !x.startsWith(site.split(".")[0] + ".")).slice(0, 2)) { const c = await certSpotter(v, true, 1); if (c) { const fresh = c.filter(x => Date.parse(x.not_before) > Date.now() - 30 * 864e5); if (fresh.length) lkCerts.push(`${v}: cert ${fresh[0].not_before.slice(0, 10)} (${fresh[0].issuer?.friendly_name || "?"})`); } }
  const lkEv = lk.map(([v, e]) => `${v}: ${e === true ? "registered" : e === false ? "NXDOMAIN" : "lookup failed"}`).join("\n") + (lkCerts.length ? "\nFresh certs:\n" + lkCerts.join("\n") : "");
  checks.push(mk("lookalikes", "Lookalike domains", 0, lkCerts.length ? "warn" : "info", reg.length ? `${reg.length} of the ${lk.length} closest lookalikes are registered: ${reg.join(", ")}.${lkCerts.length ? ` ${lkCerts.length} got a new HTTPS cert in the last 30 days.` : ""} Registered isn't proof of phishing; Frontwarden Monitor watches them.` : `None of the ${lk.length} closest lookalikes are registered.`, reg.length ? fixFor("lookalikes", {}) : "", lkEv));
  return { checks, meta: {} };
}
// ===== unhijack-monitor: cron watcher + Telegram bot =====
// env: KV (kv namespace), TG_TOKEN (secret), WEBHOOK_SECRET (plain), ADMIN_CHAT_ID (plain)
const MAX_PER_CHAT = 3, MAX_DOMAINS = 300, LK_BATCH = 10, SLOT_MS = 5 * 60 * 1000;
const OWNER_MAX_PER_CHAT = 50;
function ownerChats(env) { return new Set([env.ADMIN_CHAT_ID, ...String(env.OWNER_CHAT_IDS || "").split(",")].map(x => String(x ?? "").trim()).filter(Boolean)); }
function chatLimit(env, chat) { return ownerChats(env).has(String(chat)) ? OWNER_MAX_PER_CHAT : MAX_PER_CHAT; }
// third-party loaders whose body is generated per request (container config, timestamps): hash changes are noise
const VOLATILE_TP = [/^https:\/\/(www\.)?googletagmanager\.com\/(gtag\/js|gtm\.js)/i, /^https:\/\/(www\.|ssl\.)?google-analytics\.com\//i, /^https:\/\/connect\.facebook\.net\/[^/]+\/fbevents\.js/i, /^https:\/\/static\.hotjar\.com\/c\/hotjar-/i, /^https:\/\/(www\.)?clarity\.ms\/tag\//i, /^https:\/\/snap\.licdn\.com\/li\.lms-analytics\//i];
function volatileTp(u) { return VOLATILE_TP.some(re => re.test(u)); }
const BOT = "@frontwarden_bot";

async function tg(env, method, body) {
  if (!env.TG_TOKEN) return { ok: false, description: "no token" };
  for (let i = 0; i < 2; i++) {
    const r = await tfetch(`https://api.telegram.org/bot${env.TG_TOKEN}/${method}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) }, 10000);
    const j = await r.json().catch(() => ({ ok: false }));
    const ra = j && j.parameters && j.parameters.retry_after;
    if (r.status === 429 && i === 0 && ra != null && ra <= 10) { await sleep(ra * 1000); continue; }
    return j;
  }
  return { ok: false, description: "rate limited" };
}
const esc = s => String(s == null ? "" : s).replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c]);
async function send(env, chat, html) { return tg(env, "sendMessage", { chat_id: chat, text: html, parse_mode: "HTML", disable_web_page_preview: true }); }

// ---------- KV state ----------
const getJ = async (env, k, d = null) => (await env.KV.get(k, "json")) ?? d;
const putJ = (env, k, v) => env.KV.put(k, JSON.stringify(v));
async function domList(env) { return getJ(env, "doms", []); }

// ---------- snapshot ----------
async function snapshot(d, env, prev, opt = { cert: true }) {
  const site = apex(d);
  const zone = await zoneOf(d, site);
  const [nsMulti, ds, reg, a4, a6, home, crt] = await Promise.all([
    multiResolve(zone, ["NS"]), dq(zone, "DS"), registryInfo(d, env),
    multiResolve(d, ["A"], ["cloudflare", "google", "quad9", "adguard", "opendns"]), dq(d, "AAAA"),
    fetchHome(d), opt.cert ? certSpotter(d, false, 3) : Promise.resolve(null),
  ]);
  const s = { d, site, zone, at: Date.now(), ok: {} };
  // NS
  const nsAns = Object.entries(nsMulti).filter(([, v]) => v.NS && v.NS.status === 0 && v.NS.data.length);
  if (nsAns.length) {
    const counts = {}; nsAns.forEach(([r, v]) => { const k = v.NS.data.join(","); (counts[k] = counts[k] || []).push(r); });
    const best = Object.entries(counts).sort((a, b) => b[1].length - a[1].length)[0];
    s.ns = best[0].split(","); s.ok.ns = true;
    s.nsDisagree = Object.keys(counts).length > 1 ? Object.entries(counts).map(([k, rs]) => `${rs.map(r => RESOLVERS[r].label).join("/")}: ${k}`) : null;
  }
  if (ds) { s.ds = recs(ds, "DS").sort(); s.ok.ds = true; }
  if (reg && !reg.error && !reg.sharedSuffix) { s.reg = { status: (reg.status || []).slice().sort(), registrar: reg.registrar || null, ianaId: reg.ianaId || null, expiry: reg.expiry || null }; s.ok.reg = true; }
  // A / AAAA + ASN
  const aAns = Object.entries(a4).filter(([, v]) => v.A && v.A.status === 0);
  if (aAns.length) {
    s.ips = [...new Set(aAns.flatMap(([, v]) => v.A.data))].sort(); s.ok.a = true;
    if (a6 && a6.Status === 0) s.ips6 = recs(a6, "AAAA").sort();
    const asn = Object.assign({}, prev?.asnOf || {});
    const need = [...s.ips, ...(s.ips6 || [])].filter(ip => !asn[ip]).slice(0, 6);
    await Promise.all(need.map(async ip => { const a = await asnOf(ip); if (a) asn[ip] = a; }));
    s.asnOf = Object.fromEntries([...s.ips, ...(s.ips6 || [])].filter(ip => asn[ip]).map(ip => [ip, asn[ip]]));
    s.asns = [...new Set(Object.values(s.asnOf))].sort();
    s.resolverAsns = Object.fromEntries(aAns.map(([r, v]) => [r, [...new Set(v.A.data.map(ip => s.asnOf[ip]).filter(Boolean))]]));
  }
  // cert (exact host)
  if (crt && crt.length) {
    const latest = crt.slice().sort((a, b) => Date.parse(b.not_before) - Date.parse(a.not_before))[0];
    s.cert = { id: latest.id, issuer: latest.issuer?.friendly_name || latest.issuer?.name, nb: latest.not_before, names: (latest.dns_names || []).slice(0, 4) };
    s.issuers = [...new Set(crt.map(c => c.issuer?.friendly_name || c.issuer?.name).filter(Boolean))].sort(); s.ok.cert = true;
  }
  // scripts + drainer
  if (home.ok) {
    s.ok.web = true;
    const list = scriptSrcs(home.html, home.url).filter(x => x.host !== "challenges.cloudflare.com");
    const scripts = await fetchScripts(list, site, 6, true);
    s.tp = {}; s.tpSize = {}; const tpEv = {}; Object.defineProperty(s, "_tpEv", { value: tpEv, enumerable: false }); let findings = scanJS(inlineScripts(home.html), "inline script", site);
    for (const x of scripts) {
      if (x.error) continue;
      if (!isFirstParty(x.host, site)) { s.tp[x.url] = x.hash; s.tpSize[x.url] = x.size; tpEv[x.url] = { raw: x.rawHash, head: x.text.slice(0, 2048) }; }
      findings = findings.concat(scanJS(x.text, x.url, site));
    }
    s.tpHosts = [...new Set(list.filter(x => !isFirstParty(x.host, site)).map(x => x.host))].sort(); s.tpCanon = TP_CANON_V;
    s.drainer = findings.filter(f => f.level === "strong").map(f => ({ k: f.sig + "|" + f.where, detail: f.detail, where: f.where, sample: f.sample.slice(0, 160) }));
    s.medium = findings.filter(f => f.level === "medium").map(f => f.detail);
  }
  return s;
}

// ---------- diff -> alerts ----------
const WHY = {
  ns: ["Whoever runs these nameservers decides where your users land. This is exactly how the Balancer (2023) and Galxe (2023) frontends were hijacked.", "If you didn't change NS: lock your registrar account, restore the old NS, post a warning to users, and contact your registrar's abuse team."],
  nsDisagree: ["Resolvers disagree on your nameservers. That's normal for a few hours after you change them, and it's also what a hijack looks like while it spreads.", "Confirm at your registrar the NS are yours. If you made no change, treat it as an active hijack."],
  ds: ["DNSSEC records changed or were removed. Attackers who take a domain often strip DNSSEC so forged answers aren't rejected.", "If you didn't change DNSSEC, check the registrar account and DNS provider audit logs now."],
  regStatus: ["Lock status at the registry changed. Removing transfer/update locks is a common first step before a domain is moved.", "If you didn't request it, contact your registrar immediately and re-enable the locks."],
  registrarBreach: ["Your registrar disclosed a security breach.", "Rotate the registrar password and 2FA, confirm transfer lock, and check your NS and DS records."],
  registrar: ["The domain's registrar changed: the domain was transferred.", "If this wasn't planned, contact both registrars now; this is a domain theft in progress."],
  asn: ["Your domain now resolves to a network it didn't use before.", "Confirm the new IPs belong to your hosting/CDN. If not, your DNS records were changed: lock the DNS account and restore records."],
  asnOutlier: ["One resolver hands out IPs on a network the others don't. That can be geo-routing, or DNS poisoning.", "Check those IPs belong to you; if not, report to the resolver and your DNS provider."],
  issuer: ["A certificate was issued by a CA this domain hasn't used. Attackers with brief DNS control get certs this way, so the clone shows a padlock.", "If you didn't request it, check DNS changes and revoke the cert via the CA. CAA records prevent this."],
  tpHost: ["Your homepage started loading a script from a new outside host. Vendor and CDN scripts run with full access to the wallet connection (Ledger Connect Kit, 2023).", "Confirm your team added it. If not, take the frontend down and find where the tag came from."],
  tpHash: ["A third-party script at the same URL now has different content. Same URL, new code is how the Ledger Connect Kit drainer (2023) reached users.", "Diff the file against the vendor's release notes; pin it with SRI or self-host."],
  drainer: ["Code matching a known wallet-drainer pattern appeared in your frontend.", "Put the site in maintenance now, find where the code came from (deploy, CDN, vendor, edge worker), rotate credentials, and tell users to revoke approvals at revoke.cash."],
  lookalike: ["A new domain that looks like yours just appeared. Phishing kits use these in ads, replies and DMs.", "Report it to MetaMask (github.com/MetaMask/eth-phishing-detect), SEAL 911 and the registrar's abuse contact."],
};
function diff(p, n) {
  const out = []; const A = (type, head, detail) => out.push({ type, head, detail });
  if (p.ok?.ns && n.ok?.ns && p.ns.join() !== n.ns.join()) A("ns", "Nameservers changed", `${p.ns.join(", ")} → ${n.ns.join(", ")}`);
  if (n.nsDisagree && !p.nsDisagree) A("nsDisagree", "Resolvers disagree on nameservers", n.nsDisagree.join("\n"));
  if (p.ok?.ds && n.ok?.ds && p.ds.join() !== n.ds.join()) A("ds", p.ds.length && !n.ds.length ? "DNSSEC removed" : "DNSSEC (DS) changed", `${p.ds.length ? p.ds.join(" | ") : "none"} → ${n.ds.length ? n.ds.join(" | ") : "none"}`);
  if (p.ok?.reg && n.ok?.reg) {
    const lockish = s => s.filter(x => /prohibited|hold|pending/.test(x)).join(",");
    if (lockish(p.reg.status) !== lockish(n.reg.status)) A("regStatus", "Registry status changed", `${p.reg.status.join(", ") || "none"} → ${n.reg.status.join(", ") || "none"}`);
    if (p.reg.registrar && n.reg.registrar && p.reg.registrar !== n.reg.registrar) A("registrar", "Registrar changed", `${p.reg.registrar} → ${n.reg.registrar}`);
  }
  if (p.asns && n.asns) {
    const newA = n.asns.filter(a => !p.asns.includes(a));
    if (newA.length) A("asn", "Website moved to a new network", `AS${p.asns.join(", AS")} → AS${n.asns.join(", AS")} (IPs: ${n.ips.slice(0, 4).join(", ")})`);
    else if (n.resolverAsns) {
      const per = Object.entries(n.resolverAsns); const odd = [];
      for (const [r, as] of per) for (const a of as) if (!per.some(([r2, as2]) => r2 !== r && as2.includes(a)) && !p.asns.includes(a)) odd.push(`${RESOLVERS[r].label} → AS${a}`);
      if (odd.length) A("asnOutlier", "One resolver returns a different network", odd.join("; "));
    }
  }
  if (p.ok?.cert && n.ok?.cert && n.cert.id !== p.cert.id && n.cert.issuer && !p.issuers.includes(n.cert.issuer)) A("issuer", "Certificate from a new CA", `${n.cert.issuer} issued a cert on ${n.cert.nb.slice(0, 10)} for ${n.cert.names.join(", ")} (previous CAs: ${p.issuers.join(", ")})`);
  if (p.ok?.web && n.ok?.web) {
    const newH = (n.tpHosts || []).filter(h => !(p.tpHosts || []).includes(h) && !tpHostRecent(p, h, dayOf(n.at)));
    if (newH.length) A("tpHost", "New outside script host", newH.join(", "));
    // alert only on a hash not among the last TP_SEEN_MAX seen for that URL (CDN instances can serve a few variants)
    const tev = n._tpEv || {};
    const changed = Object.entries(n.tp || {}).filter(([u, h]) => {
      if (!(p.tp && p.tp[u] && h && !volatileTp(u))) return false;
      const seen = p.tpSeen && Array.isArray(p.tpSeen[u]) ? p.tpSeen[u] : [p.tp[u]];
      if (seen.includes(h) || (tev[u] && tev[u].raw && seen.includes(tev[u].raw))) return false;
      // a snapshot from before this canonical form (no tpSeen, or older TP_CANON_V) stored another hash of a
      // script that is pure data now: re-baseline once, no alert. Code (no raw hash) is never re-baselined.
      if ((!p.tpSeen || p.tpCanon !== TP_CANON_V) && tev[u] && tev[u].raw) return false;
      return true;
    }).map(([u]) => u);
    if (changed.length) {
      const ev = changed.slice(0, 3).map(u => ({ url: u, old: p.tp[u], new: n.tp[u], oldSize: (p.tpSize && p.tpSize[u]) ?? null, newSize: (n.tpSize && n.tpSize[u]) ?? null, head: (tev[u] && tev[u].head) || "" }));
      const evKey = `ev:${n.d}:${n.at}`;
      out.push({ type: "tpHash", head: "Third-party script content changed (same URL)", detail: changed.slice(0, 3).join("\n"), ev, evKey,
        hashes: ev.map(e => `${e.old.slice(0, 16)} → ${e.new.slice(0, 16)} (${e.oldSize ?? "?"} → ${e.newSize ?? "?"} B)`).join("\n") + `\nevidence: ${evKey}` });
    }
    const oldK = new Set((p.drainer || []).map(x => x.k)); const nd = (n.drainer || []).filter(x => !oldK.has(x.k));
    if (nd.length) A("drainer", "Drainer code detected", nd.map(x => `${x.detail}\nin ${x.where}\n…${x.sample}…`).join("\n"));
  }
  return out;
}
function alertText(d, a) {
  const [why, todo] = a.why ? [a.why, a.todo] : WHY[a.type];
  return `⚠ <b>${esc(a.head)} on ${esc(d)}</b>\n<code>${esc(a.detail).slice(0, 900)}</code>${a.hashes ? `\n<code>${esc(a.hashes).slice(0, 600)}</code>` : ""}\n\n<b>Why it matters:</b> ${esc(why)}\n<b>Do now:</b> ${esc(todo)}${a.source ? `\n<b>Source:</b> ${esc(a.source)}` : ""}`;
}
const HOOK_RE = /^https:\/\/((discord|discordapp)\.com\/api\/webhooks\/\d+\/[\w-]+|hooks\.slack\.com\/services\/[\w\/]+)$/;
function plain(html) { return html.replace(/<[^>]+>/g, "").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&"); }
async function postHook(url, text) {
  try { const slack = url.includes("hooks.slack.com"); const r = await fetch(url, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(slack ? { text } : { content: text.slice(0, 1900), allowed_mentions: { parse: [] } }) }); return r.ok; } catch { return false; }
}
// Only flap-prone alert types are deduped. Critical types (ns, ds, regStatus, registrar, issuer, tpHash, drainer)
// already fire only on a real snapshot change and must always be delivered (a re-hijack after a restore must alert).
const ALERT_DEDUP_TTL = { nsDisagree: 86400, asnOutlier: 86400, lookalike: 86400, tpHost: 6 * 3600 };
async function alertKey(d, a) { const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(a.type + "\n" + a.detail)); return "alerted:" + d + ":" + a.type + ":" + [...new Uint8Array(h)].slice(0, 8).map(b => b.toString(16).padStart(2, "0")).join(""); }
async function alertChats(env, d, rec, alerts) {
  const todo = []; for (const a of alerts) { const ttl = a.ttl || ALERT_DEDUP_TTL[a.type]; if (!ttl) { todo.push([a, null, 0]); continue; } const k = a.dedupKey || await alertKey(d, a); if (await env.KV.get(k)) { console.log("alert dedup skip", d, a.type); continue; } todo.push([a, k, ttl]); }
  if (!todo.length) return;
  for (const [, k, ttl] of todo) if (k) await env.KV.put(k, "1", { expirationTtl: ttl });
  alerts = todo.map(([a]) => a);
  const hooks = {}; for (const chat of rec.chats) { const c = await getJ(env, "chat:" + chat, null); if (c && c.hook) hooks[chat] = c.hook; }
  for (const a of alerts) for (const chat of rec.chats) {
    const t = alertText(d, a); const r = await send(env, chat, t); if (!r.ok) console.log("send fail", chat, r.description);
    if (hooks[chat]) { const ok = await postHook(hooks[chat], plain(t) + `\nLive status: https://frontwarden.pages.dev/v/${d}`); if (!ok) console.log("hook fail", chat); }
  }
}
function summary(s, title) {
  const L = [];
  L.push(`<b>${esc(title || s.d)}</b>`);
  if (s.ok.ns) L.push(`NS: ${esc(s.ns.join(", "))}${s.nsDisagree ? " ⚠ resolvers disagree" : ""}`);
  if (s.ok.ds) L.push(`DNSSEC: ${s.ds.length ? "on (DS published)" : "off"}`);
  if (s.ok.reg) L.push(`Registry: ${esc(s.reg.status.join(", ") || "no status published")}${s.reg.registrar ? " · " + esc(s.reg.registrar) : ""}${s.reg.expiry ? " · expires " + s.reg.expiry.slice(0, 10) : ""}`);
  else L.push("Registry: not available for this domain");
  { const rb = s.ok.reg && s.reg ? registrarBreach(s.reg.registrar, s.reg.ianaId) : null;
    if (rb) L.push(`⚠ Registrar notice: ${esc(rb.name)} disclosed a breach on ${rb.disclosed}. Rotate the registrar password and 2FA, confirm transfer lock, check NS/DS. ${esc(rb.source)}`); }
  if (s.ok.a) L.push(`IPs: ${esc(s.ips.slice(0, 4).join(", "))}${s.asns?.length ? " (AS" + s.asns.join(", AS") + ")" : ""}`);
  if (s.ok.cert) L.push(`Latest cert: ${esc(s.cert.issuer)}, ${s.cert.nb.slice(0, 10)}`);
  if (s.ok.web) L.push(`Outside scripts: ${s.tpHosts.length ? esc(s.tpHosts.join(", ")) : "none"} · drainer signatures: ${s.drainer.length ? "⚠ " + s.drainer.length : "none"}`);
  else L.push("Homepage: not reachable right now");
  return L.join("\n");
}

// ---------- lookalike page classification (2026-12-29) ----------
// A registered lookalike is not phishing by itself: most are parked or listed for sale (froo.xyz for faroo.xyz was a
// spaceship.com "for sale" page and fired the full "Report it" alert). Each lookalike's homepage is fetched (short
// timeout, at most 3 hops + 1 script) and classified:
//   suspicious: wallet-connect / web3 code, drainer code, a form asking for a seed phrase or private key, a redirect
//               to a claim/airdrop/connect-wallet style URL, on MetaMask's list, or (for a typo of the name) the
//               target's brand in its title / logo, or images hot-linked from the target. -> full alert.
//   parked:     for-sale / parking page (sedo, dan.com, afternic, godaddy, bodis, parkingcrew, above.com,
//               hugedomains, atom.com, spaceship, namecheap ...). empty: (near-)empty page. site: some other site.
//   owner:      redirects to the watched domain itself (defensive registration). none: no website answers.
// Only suspicious ones alarm. A newly found non-suspicious lookalike gets one silent (no notification) line. Every
// known lookalike is re-checked in rotation with the run's leftover subrequests, and one that turns suspicious
// later alarms then. Lookalikes known before this change are classified silently the first time (baseline: they
// were already alerted, or were part of the first pass).
const LK_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const LK_CHECKS = 2, LK_TIMEOUT = 6000, LK_BODY_MAX = 300000, LK_QUIET_TTL = 7 * 86400;
const LK_MARKETS = [
  [/sedo(parking)?\.com|\bsedo\b/i, "Sedo"], [/\bdan\.com\b/i, "Dan.com"], [/afternic\.com|\bafternic\b/i, "Afternic"],
  [/godaddy\.com\/(domainsearch|forsale|domain-?auctions|domains\/)|img\d*\.wsimg\.com\/parking|parked free,? courtesy of godaddy|godaddy auctions/i, "GoDaddy"],
  [/bodis\.com|\bbodis\b/i, "Bodis"], [/parkingcrew\.(net|com)/i, "ParkingCrew"], [/\babove\.com\b/i, "Above.com"],
  [/hugedomains\.com/i, "HugeDomains"], [/\batom\.com\b|squadhelp\.com/i, "Atom"],
  [/forsale\.spaceship(-cdn)?\.com|listed with spaceship\.com|spaceship\.com\/domain-search/i, "Spaceship"],
  [/parkingpage\.namecheap\.com|namecheap\.com\/domains\/registration|namecheap parking/i, "Namecheap"],
  [/undeveloped\.com|efty\.com|domainmarket\.com|buydomains\.com|brandbucket\.com|perfectdomain\.com|domainnamesales\.com|uniregistry\.com|epik\.com\/(domain|forsale)|porkbun\.com\/(parked|checkout)|parklogic|skenzo|voodoo\.com\/|dynadot\.com\/market|sav\.com\/(domain|forsale)/i, "a domain marketplace"],
];
const LK_PARK_TEXT = /\b(this|the) domain( name)?\b[^.<]{0,40}\b(is|may be|might be) (for sale|available)\b|\bdomain (is )?for sale\b|\bfor sale\b|buy this domain|make (an|me an|your) offer|\bown [a-z0-9][a-z0-9.-]*\.[a-z]{2,} today\b|get this domain|inquire about this domain|is available for (purchase|sale)|\bparked (free|domain|by)\b|\bdomain parking\b|related search(es| topics)?\b|sponsored (listings|links|results)|has expired and may be renewed|\bdomain (has )?expired\b|\b(launching|coming) soon\b|under construction/i;
const LK_PARK_URL = /\/lander\b|\/\/ww\d+\.|[?&](tm|subid)=|\/(forsale|for-sale|domain-for-sale|buy-domain)\b/i;
const LK_SEED = /\b(seed|recovery|secret|mnemonic|backup|wallet)\s*(phrase|words?)\b|\bprivate\s*key\b|\b(12|24)[\s-]*words?\b|\bkeystore\b/i;
const LK_WEB3 = /window\.ethereum|eth_requestAccounts|wallet_switchEthereumChain|eth_signTypedData|walletconnect|web3modal|rainbowkit|\bwagmi\b|@reown|reown\.com|\bappkit\b|solana\/wallet-adapter|window\.solana|window\.phantom|phantom\.app\/ul|\bconnectWallet\b|connect[\s_-]*(your\s+)?wallet|wallet[\s_-]*connect/i;
const LK_BAD_PATH = /(claim|airdrop|reward|giveaway|drop|connect-?wallet|wallet-?connect|revoke|migrat|restore|rectif|validat|sync-?wallet|dapp|bridge-?fix)/i;
function lkMarket(s) { for (const [re, name] of LK_MARKETS) if (re.test(s)) return name; return null; }
function lkVisible(html) { return (html || "").replace(/<!--[\s\S]*?-->/g, " ").replace(/<(script|style|noscript|template)\b[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim(); }
function lkTitle(html) {
  const out = []; const t = (html || "").match(/<title[^>]*>([\s\S]{0,300}?)<\/title>/i); if (t) out.push(t[1]);
  for (const m of (html || "").matchAll(/<meta\b[^>]*(?:property|name)=["'](?:og:site_name|og:title|application-name|apple-mobile-web-app-title|twitter:title)["'][^>]*>/gi)) { const c = m[0].match(/content=["']([^"']{0,200})["']/i); if (c) out.push(c[1]); }
  for (const m of (html || "").matchAll(/<img\b[^>]*\balt=["']([^"']{1,80})["']/gi)) out.push(m[1]);
  return out.join(" | ");
}
function lkHost(u) { try { return new URL(u).hostname.toLowerCase(); } catch { return ""; } }
function lkHops(hops, v) { return (hops || []).map(u => ({ u, h: lkHost(u) })).filter(x => x.h); }
// page: { html, url, hops: [urls], script: text|null, err } ; target: the watched domain (apex)
function classifyLookalike(v, target, page) {
  const why = [], strong = []; const html = page.html || "", hops = lkHops(page.hops, v);
  const tl = target.slice(0, -(pslSplit(target, false).suffix.length + 1)), vl = v.slice(0, -(pslSplit(v, false).suffix.length + 1));
  if (MM_CACHE && MM_CACHE.bl && (MM_CACHE.bl.has(v) || MM_CACHE.bl.has("www." + v))) strong.push("on MetaMask's phishing list");
  // redirects: to the target itself (defensive), to a marketplace (parked), or to a drainer-style landing page
  const owner = hops.length && hops.every(x => x.h === target || x.h.endsWith("." + target) || x.h === v || x.h.endsWith("." + v)) && hops.some(x => x.h === target || x.h.endsWith("." + target));
  for (const x of hops) { if (x.h === target || x.h.endsWith("." + target) || x.h === v || x.h.endsWith("." + v) || lkMarket(x.u) || LK_PARK_URL.test(x.u)) continue; if (LK_BAD_PATH.test(x.u.replace(/^https?:\/\//, ""))) { strong.push(`redirects to ${x.u.slice(0, 120)}`); break; } if (MM_CACHE && MM_CACHE.bl && MM_CACHE.bl.has(x.h)) { strong.push(`redirects to ${x.h} (on MetaMask's phishing list)`); break; } }
  const text = lkVisible(html), title = lkTitle(html);
  const code = html + "\n" + (page.script || "");
  if (LK_SEED.test(text + " " + title) && /<(input|textarea)\b/i.test(html)) strong.push("asks for a seed phrase or private key");
  const w = code.match(LK_WEB3); if (w) strong.push(`wallet-connect code (${w[0].slice(0, 40)})`);
  try { const dr = scanJS(inlineScripts(html) + "\n" + (page.script || ""), v, v).filter(f => f.level === "strong"); if (dr.length) strong.push(`drainer code (${dr[0].detail.slice(0, 80)})`); } catch {}
  const market = lkMarket(code) || hops.map(x => lkMarket(x.u)).find(Boolean) || null;
  const parked = !!market || LK_PARK_TEXT.test(text + " " + title) || hops.some(x => LK_PARK_URL.test(x.u)) || /location(\.href)?\s*=\s*["'][^"']*\/lander\b/i.test(html);
  // brand copy: only for a different label (a TLD variant naturally carries the name), or images/icons hot-linked from the target
  const brand = [];
  if (vl !== tl && tl.length >= 4 && new RegExp(`(^|[^a-z0-9])${tl.replace(/[^a-z0-9]/g, "[^a-z0-9]?")}([^a-z0-9]|$)`, "i").test(title)) brand.push(`uses the "${tl}" name in its title or logo`);
  const tgtEsc = target.replace(/\./g, "\\.");
  if (new RegExp(`<(img|link|source)\\b[^>]*(src|href)=["']https?:\\/\\/([a-z0-9-]+\\.)*${tgtEsc}\\/`, "i").test(html)) brand.push(`loads images or icons from ${target}`);
  if (strong.length) return { c: "suspicious", why: [...strong, ...brand].slice(0, 4) };
  if (parked) return { c: "parked", why: [market ? `for sale or parked (${market})` : "for sale or parked"] };
  if (owner) return { c: "owner", why: [`redirects to ${target}`] };
  if (brand.length) return { c: "suspicious", why: brand.slice(0, 4) };
  if (page.err) return { c: "none", why: [page.err] };
  if (text.length < 30 && !page.script && !/<script\b[^>]*\bsrc=/i.test(html)) return { c: "empty", why: ["empty page"] };
  return { c: "site", why: [`a website with no wallet or phishing signs${title ? ` ("${title.slice(0, 60).trim()}")` : ""}`] };
}
// fetch the lookalike's homepage: https first (http if https fails), manual redirects (each hop is a subrequest),
// and for a script-only page (SPA) its first same-host script, since a drainer app can render everything in JS
async function lkFetch(v, target, left) {
  const hops = []; let url = `https://${v}/`, triedHttp = false;
  for (let i = 0; i < 4; i++) {
    if (left() < 1) return { err: "budget", hops };
    let r; try { r = await tfetch(url, { redirect: "manual", headers: { "user-agent": LK_UA, accept: "text/html,application/xhtml+xml,*/*" } }, LK_TIMEOUT); }
    catch { if (!hops.length && !triedHttp) { triedHttp = true; url = `http://${v}/`; continue; } return { err: "no website answers", hops }; }
    const loc = r.headers.get("location");
    if (r.status >= 300 && r.status < 400 && loc) {
      let next; try { next = new URL(loc, url).href; } catch { return { err: "bad redirect", hops }; }
      hops.push(next); const h = lkHost(next);
      // stop at a marketplace, at the target itself, or at a drainer-style URL: the URL already says what it is
      if (lkMarket(next) || LK_PARK_URL.test(next) || h === target || h.endsWith("." + target) || (!(h === v || h.endsWith("." + v)) && LK_BAD_PATH.test(next.replace(/^https?:\/\//, "")))) return { hops, url: next, html: "" };
      url = next; continue;
    }
    let html = ""; try { html = (await r.text()).slice(0, LK_BODY_MAX); } catch {}
    if (r.status >= 500 && !html.trim()) return { err: `no website answers (HTTP ${r.status})`, hops };
    let script = null;
    if (lkVisible(html).length < 200 && left() >= 1) {
      const host = lkHost(url); const s = scriptSrcs(html, url).map(x => (typeof x === "string" ? x : x.url || x.src)).filter(u => u && (lkHost(u) === host || lkHost(u).endsWith("." + v)))[0];
      if (s) { try { const sr = await tfetch(s, { headers: { "user-agent": LK_UA } }, LK_TIMEOUT); if (sr.ok) script = (await sr.text()).slice(0, 600000); } catch {} }
    }
    return { url, hops, html, script, status: r.status };
  }
  return { err: "too many redirects", hops };
}
const LK_LABEL = { parked: "parked / for sale", empty: "an empty page", site: "an unrelated-looking site", none: "registered with no website", owner: "redirecting to you", new: "new" };
async function lkQuiet(env, d, rec, v, cls) {
  const k = `alerted:${d}:lkq:${v}`; if (await env.KV.get(k)) return; await env.KV.put(k, "1", { expirationTtl: LK_QUIET_TTL });
  const t = `ℹ <b>Lookalike registered: ${esc(v)}</b> (looks like ${esc(d)})\n${esc(LK_LABEL[cls.c] || cls.c)}: ${esc(cls.why.join("; "))}. No wallet or phishing signs, so nothing to report. I'll keep checking it and alert if that changes.`;
  for (const chat of rec.chats) { const r = await tg(env, "sendMessage", { chat_id: chat, text: t, parse_mode: "HTML", disable_web_page_preview: true, disable_notification: true }); if (!r.ok) console.log("quiet send fail", chat, r.description); }
}
async function lkCheck(env, d, rec, v, prev, left) {
  const page = await lkFetch(v, apex(d), left); if (page.err === "budget") return null;
  let cls = classifyLookalike(v, apex(d), page); const now = Date.now();
  // a fetch that failed never overwrites what an earlier check saw (no suspicious -> none -> suspicious re-alarm)
  if (cls.c === "none" && prev && prev.c && prev.c !== "new" && prev.c !== "none") cls = { c: prev.c, why: prev.why || [] };
  const next = { c: cls.c, why: cls.why.slice(0, 4), at: now, since: prev && prev.c === cls.c && prev.since ? prev.since : now };
  if (prev && prev.c === "new") {
    if (cls.c === "suspicious") {
      const c = left() >= 1 + rec.chats.length ? await certSpotter(v, true, 1) : null; const nbf = c && c.length ? c.map(x => x.not_before).sort().pop() : null;
      await alertChats(env, d, rec, [{ type: "lookalike", head: "New lookalike domain with phishing signs", detail: `${v} now exists${nbf ? `, HTTPS cert issued ${nbf.slice(0, 10)}` : ""}\nSigns: ${next.why.join("; ")}` }]);
    } else await lkQuiet(env, d, rec, v, next);
  } else if (prev && prev.c && prev.c !== "suspicious" && cls.c === "suspicious") {
    await alertChats(env, d, rec, [{ type: "lookalike", head: "Lookalike domain turned suspicious", detail: `${v} was ${LK_LABEL[prev.c] || prev.c}${prev.since ? ` since ${new Date(prev.since).toISOString().slice(0, 10)}` : ""}; now:\n${next.why.join("; ")}` }]);
  }
  return next;
}
// ---------- lookalike batch ----------
// The lookalike step of a run has ~10-15 subrequests left after the probes and the full snapshot, so page checks get
// their own runs instead of only leftovers: (1) a domain with a newly found lookalike waiting for its first check
// (KV lk:due) is served first, on the next run; (2) every LK_RECHECK_EVERY-th turn of a domain in the lookalike
// rotation re-checks its known lookalikes (oldest first) instead of a DNS batch; (3) any budget left after a DNS
// batch is used for checks too. The DNS batch index counts only batch turns, so no batch is ever skipped.
const LK_RECHECK_EVERY = 3;
function lkCost(rec) { return 6 + 2 * ((rec && rec.chats && rec.chats.length) || 1); } // up to 5 fetches, a cert lookup, a message (+ hook) per chat
async function lookalikeChecks(env, d, rec, lk, left, max = LK_CHECKS) {
  lk.cls = lk.cls || {};
  const rank = v => (lk.cls[v] && lk.cls[v].c === "new" ? 0 : lk.cls[v] ? 2 : 1);
  const order = Object.keys(lk.known || {}).sort((a, c) => rank(a) - rank(c) || ((lk.cls[a] && lk.cls[a].at) || 0) - ((lk.cls[c] && lk.cls[c].at) || 0) || (a < c ? -1 : 1));
  const checked = []; let n = 0;
  for (const v of order) {
    if (rank(v) !== 0 && n >= max) break; if (left() < lkCost(rec)) break;
    const r = await lkCheck(env, d, rec, v, lk.cls[v], left); if (!r) break;
    lk.cls[v] = r; n++; checked.push(v + ":" + r.c);
  }
  for (const v of Object.keys(lk.cls)) if (!lk.known[v]) delete lk.cls[v];
  return checked;
}
const lkHasNew = lk => Object.values((lk && lk.cls) || {}).some(x => x && x.c === "new");
async function lkDue(env, d, add) {
  const due = await getJ(env, "lk:due", []); const has = due.includes(d);
  if (add && !has) await putJ(env, "lk:due", [...due, d]); else if (!add && has) await putJ(env, "lk:due", due.filter(x => x !== d));
}
// k: how many times this domain has had the lookalike step (floor(slot / number of watched domains))
async function lookalikeBatch(env, d, rec, k, left = () => 99, mode = "auto") {
  const vars = lookalikes(apex(d)); if (!vars.length) return;
  const lk = await getJ(env, "lk:" + d, { known: {}, passes: 0, seen: [] }); lk.seen = lk.seen || []; lk.cls = lk.cls || {};
  if (mode === "due" || (mode === "auto" && k % LK_RECHECK_EVERY === LK_RECHECK_EVERY - 1 && Object.keys(lk.known).length)) {
    const checked = await lookalikeChecks(env, d, rec, lk, left, mode === "due" ? 0 : LK_CHECKS);
    if (checked.length) await putJ(env, "lk:" + d, lk);
    if (mode === "due" && !lkHasNew(lk)) await lkDue(env, d, false);
    return { mode: mode === "due" ? "new-check" : "recheck", pages: checked.join(" ") };
  }
  const nb = Math.ceil(vars.length / LK_BATCH); const m = k - Math.floor((k + 1) / LK_RECHECK_EVERY); const b = m % nb;
  const batch = vars.slice(b * LK_BATCH, (b + 1) * LK_BATCH);
  const res = await Promise.all(batch.map(async v => [v, await domainExists(v)]));
  const fresh = res.filter(([v, e]) => e === true && !lk.known[v]).map(([v]) => v);
  let changed = false;
  for (const v of fresh) { lk.known[v] = Date.now(); changed = true; if (lk.passes >= 1) lk.cls[v] = { c: "new", at: 0 }; }
  if (lk.passes < 1) { if (!lk.seen.includes(b)) { lk.seen.push(b); changed = true; } if (lk.seen.length >= nb) { lk.passes = 1; changed = true; } }
  const checked = await lookalikeChecks(env, d, rec, lk, left); if (checked.length) changed = true;
  if (changed) await putJ(env, "lk:" + d, lk);
  if (lkHasNew(lk)) await lkDue(env, d, true); // no budget left this run: the next run checks it first
  return { batch: b + 1 + "/" + nb, checked: res.map(([v, e]) => v + ":" + e).join(" "), fresh, pages: checked.join(" ") };
}

// ---------- registrar breach: one alert per domain per breach ----------
function breachAlertFor(d, snap, now = Date.now()) {
  if (!snap || !snap.ok || !snap.ok.reg || !snap.reg) return null;
  const b = registrarBreach(snap.reg.registrar, snap.reg.ianaId, now); if (!b) return null;
  const ttl = Math.max(86400, Math.ceil((Date.parse(b.until + "T00:00:00Z") + 30 * 864e5 - now) / 1000));
  return { type: "registrarBreach", head: `Your registrar (${b.name}) disclosed a breach`, detail: `${snap.reg.registrar || b.name}${snap.reg.ianaId ? " (IANA " + snap.reg.ianaId + ")" : ""} · disclosed ${b.disclosed}`,
    why: `${b.summary} Exposed: ${b.leaked} Nothing on ${d} looks changed because of it, but the account that controls this domain sits there.`,
    todo: "\n• " + b.advice.join("\n• "), source: b.source, dedupKey: `alerted:${d}:registrarBreach:${b.id}`, ttl };
}
// ---------- cron ----------
async function monthly(env, when) {
  const t = new Date(when); if (t.getUTCDate() !== 1 || t.getUTCHours() !== 6) return;
  const mk = "monthly:" + t.toISOString().slice(0, 7); if (await env.KV.get(mk)) return; await env.KV.put(mk, "1", { expirationTtl: 60 * 60 * 24 * 40 });
  const byChat = {}; for (const d of await domList(env)) { const r = await getJ(env, "dom:" + d); for (const c of (r && r.chats) || []) (byChat[c] = byChat[c] || []).push(d); }
  for (const [chat, ds] of Object.entries(byChat)) {
    const t2 = `📄 <b>Your monthly security report is ready</b>\n\n${ds.map(d => `• ${esc(d)}: https://frontwarden.pages.dev/report/${d}`).join("\n")}\n\nOpen it and tap Download PDF to share with investors, exchanges or your team.`;
    await send(env, chat, t2); const c = await getJ(env, "chat:" + chat, null); if (c && c.hook) await postHook(c.hook, plain(t2));
  }
}
// ---------- cadence: light NS probes every run, full snapshot in rotation (2026-12-26) ----------
// Free plan: 50 subrequests per invocation. A full snapshot costs ~20 and a lookalike batch ~10, so only one full
// snapshot fits per 5-minute run. On top of it every run makes ONE DoH NS query (Cloudflare) for the next
// probesPerRun(n) domains, so each watched domain gets an NS check at least every PROBE_EVERY_MS (up to PROBE_MAX per
// run). A probe never alerts: when its answer differs from the stored snapshot (or the zone is NXDOMAIN) the domain
// gets the run's full snapshot instead of the rotation domain, and alerts come only from that snapshot's diff().
const PROBE_EVERY_MS = 15 * 60 * 1000, PROBE_MAX = 17, SUBREQ_CAP = 50, LK_RESERVE = 14;
function probesPerRun(n) { return Math.min(n, PROBE_MAX, Math.ceil(n * SLOT_MS / PROBE_EVERY_MS)); }
function probeWindow(doms, slot) { const np = probesPerRun(doms.length), st = (slot * np) % doms.length; return Array.from({ length: np }, (_, i) => doms[(st + i) % doms.length]); }
async function nsProbe(rec) {
  const s = rec && rec.snap; if (!s || !s.ok || !s.ok.ns || !Array.isArray(s.ns) || !s.zone) return null;
  let v; try { v = await dohOnce("cloudflare", s.zone, "NS", false); } catch { return null; }
  const base = s.ns.join();
  if (v.Status === 3) return { changed: true, ans: "NXDOMAIN" };
  if (v.Status !== 0) return null;
  const ans = [...new Set(recs(v, "NS"))].sort().join(); if (!ans) return null;
  const known = ans === base || (rec.probeNs && rec.probeNs.base === base && rec.probeNs.seen === ans); // a divergence a full snapshot already checked
  return { changed: !known, ans };
}
async function cron(env, when) {
  // count this invocation's subrequests (1 = scheduled()'s keep-warm ping); if fetch can't be wrapped, count nothing
  const f0 = globalThis.fetch; let used = 1, wrapped = false;
  try { globalThis.fetch = (...a) => { used++; return f0(...a); }; wrapped = globalThis.fetch !== f0; } catch {}
  try { return await cronRun(env, when, () => used); } finally { if (wrapped) globalThis.fetch = f0; }
}
async function cronRun(env, when, used) {
  try { await monthly(env, when); } catch (e) { console.log("monthly error", e && e.message); }
  const doms = await domList(env); if (!doms.length) return { idle: true };
  const slot = Math.floor(when / SLOT_MS);
  // 1. light NS probes (one DoH query each, no retry, no alerts)
  const probed = probeWindow(doms, slot);
  const pr = await Promise.all(probed.map(async x => { const r = await getJ(env, "dom:" + x); return [x, r && r.chats && r.chats.length ? await nsProbe(r) : null]; }));
  const changed = pr.filter(([, p]) => p && p.changed).map(([x]) => x); const probeAns = Object.fromEntries(pr.filter(([, p]) => p).map(([x, p]) => [x, p.ans]));
  const prevDue = await getJ(env, "probe:due", []); const due = prevDue.filter(x => doms.includes(x));
  for (const x of changed) if (!due.includes(x)) due.push(x);
  // 2. one full snapshot: a domain a probe flagged first, else the rotation domain
  const rot = doms[slot % doms.length]; const d = due.length ? due[0] : rot; const escalated = d !== rot || changed.includes(d);
  const rest = due.filter(x => x !== d); if (JSON.stringify(rest) !== JSON.stringify(prevDue)) await env.KV.put("probe:due", JSON.stringify(rest), { expirationTtl: 3600 });
  const probe = { n: probed.length, probed, changed, escalated: escalated ? d : null };
  const rec = await getJ(env, "dom:" + d); if (!rec || !rec.chats.length) return { skip: d, probe, subreq: used() };
  const n = await snapshot(d, env, rec.snap, { cert: !rec.snap?.ok?.cert || Math.floor(slot / doms.length) % 6 === 0 });
  const alerts = rec.snap ? diff(rec.snap, n) : [];
  // keep previous known values for sources that failed this run (never treat failure as change)
  const merged = { ...n }; for (const k of ["ns", "ds", "reg", "a", "cert", "web"]) if (!n.ok[k] && rec.snap?.ok?.[k]) { merged.ok[k] = true; if (k === "a") { merged.ips = rec.snap.ips; merged.asns = rec.snap.asns; merged.asnOf = rec.snap.asnOf; } else if (k === "web") { merged.tp = rec.snap.tp; merged.tpHosts = rec.snap.tpHosts; merged.drainer = rec.snap.drainer; } else if (k === "cert") { merged.cert = rec.snap.cert; merged.issuers = rec.snap.issuers; } else merged[k] = rec.snap[k]; }
  if (merged.issuers && rec.snap?.issuers) merged.issuers = [...new Set([...rec.snap.issuers, ...merged.issuers])].sort();
  if (merged.tpHosts && rec.snap?.tpHosts) merged.tpHosts = [...new Set(merged.tpHosts)].sort();
  if (!Array.isArray(n.tpHosts) && rec.snap?.ok?.web) merged.tpSize = rec.snap.tpSize;
  if (merged.ok.web) merged.tpSeen = tpSeenNext(rec.snap, merged);
  // n.ok is shared with merged.ok (the loop above sets merged.ok.web = true on a failed fetch), so a fresh web
  // read is told by n.tpHosts, which snapshot() sets only when the homepage loaded
  if (!Array.isArray(n.tpHosts) && rec.snap?.ok?.web) { merged.tpCanon = rec.snap.tpCanon; merged.tpHostSeen = rec.snap.tpHostSeen; }
  else if (Array.isArray(n.tpHosts)) merged.tpHostSeen = tpHostSeenNext(rec.snap, n.tpHosts, dayOf(n.at));
  { const ba = breachAlertFor(d, merged); if (ba) alerts.push(ba); } // deduped by its own key: sent once per domain per breach
  for (const a of alerts) if (a.type === "tpHash" && a.ev) await env.KV.put(a.evKey, JSON.stringify({ d, at: n.at, scripts: a.ev }), { expirationTtl: EV_TTL }).catch(e => console.log("evidence put failed", e && e.message));
  if (alerts.length) await alertChats(env, d, rec, alerts);
  const material = !rec.snap || alerts.length || JSON.stringify(strip(rec.snap)) !== JSON.stringify(strip(merged));
  const changedKeys = rec.snap ? Object.keys({ ...strip(rec.snap), ...strip(merged) }).filter(k => JSON.stringify(strip(rec.snap)[k]) !== JSON.stringify(strip(merged)[k])) : ["new"];
  if (material) rec.snap = merged;
  // remember the probe answer this full snapshot was run for, so the same divergence is not re-escalated every pass
  const pn = escalated && probeAns[d] && merged.ok?.ns && Array.isArray(merged.ns) ? { base: merged.ns.join(), seen: probeAns[d] } : null;
  if (pn) rec.probeNs = pn;
  if (material || pn) await putJ(env, "dom:" + d, rec);
  // 3. lookalikes: separate domain in rotation, only if the subrequest budget still allows a batch
  const d2 = doms[(slot + Math.floor(doms.length / 2)) % doms.length];
  let lkr = null;
  const lkd = (await getJ(env, "lk:due", [])).filter(x => doms.includes(x)); const recD = lkd.length ? await getJ(env, "dom:" + lkd[0]) : null;
  if (lkd.length && !(recD && recD.chats && recD.chats.length)) await lkDue(env, lkd[0], false);
  if (recD && recD.chats && recD.chats.length && SUBREQ_CAP - 1 - used() >= lkCost(recD)) lkr = await lookalikeBatch(env, lkd[0], recD, 0, () => SUBREQ_CAP - 1 - used(), "due");
  else if (used() + LK_RESERVE <= SUBREQ_CAP) { const rec2 = d2 === d ? rec : await getJ(env, "dom:" + d2); lkr = rec2 ? await lookalikeBatch(env, d2, rec2, Math.floor(slot / doms.length), () => SUBREQ_CAP - 1 - used()) : null; }
  else lkr = "skipped: subrequest budget";
  return { d, alerts: alerts.map(a => a.type), wrote: !!(material || pn), changedKeys, lookalikes: d2, lk: lkr, probe, subreq: used() };
}
const TP_SEEN_MAX = 5, EV_TTL = 30 * 86400;
// last TP_SEEN_MAX hashes per third-party URL (newest last); a legacy snapshot without tpSeen starts from its tp hash
function tpSeenNext(prev, cur) {
  const out = {}, ps = (prev && prev.tpSeen) || {};
  for (const [u, h] of Object.entries(cur.tp || {})) {
    if (!h || volatileTp(u)) continue;
    const was = Array.isArray(ps[u]) ? ps[u] : (prev && prev.tp && prev.tp[u] ? [prev.tp[u]] : []);
    out[u] = [...was.filter(x => x !== h), h].slice(-TP_SEEN_MAX);
  }
  return out;
}
const TP_HOST_DAYS = 7, TP_HOST_MAX = 40;
const dayOf = t => Math.floor(t / 86400000);
// script hosts seen per domain: { host: last day seen } for the last TP_HOST_DAYS days (legacy snapshot: its tpHosts)
function tpHostSeenNext(prev, hosts, day) {
  const o = {}, ps = prev && prev.tpHostSeen && typeof prev.tpHostSeen === "object" ? prev.tpHostSeen : Object.fromEntries(((prev && prev.tpHosts) || []).map(h => [h, day]));
  for (const [h, d] of Object.entries(ps)) if (Number.isFinite(d) && day - d <= TP_HOST_DAYS) o[h] = d;
  for (const h of hosts || []) o[h] = day;
  return Object.fromEntries(Object.entries(o).sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1)).slice(0, TP_HOST_MAX).sort((a, b) => (a[0] < b[0] ? -1 : 1)));
}
function tpHostRecent(p, h, day) { const d = p.tpHostSeen && p.tpHostSeen[h]; return Number.isFinite(d) && day - d <= TP_HOST_DAYS; }
function strip(s) { if (!s) return s; const { at, asnOf, resolverAsns, medium, ips, ips6, tpSize, ...rest } = s; return { ...rest, asns: s.asns }; }

// ---------- bot ----------
const HELP = `I watch your dapp's domain and alert this chat within minutes if its nameservers, DNSSEC, registrar lock status, TLS certificate issuer or outside scripts change, if drainer code appears, or if a new lookalike domain shows up.\n\n/watch yourdomain.com: start watching (up to ${MAX_PER_CHAT} per chat)\n/unwatch yourdomain.com: stop\n/list: what this chat watches\n/status yourdomain.com: current snapshot\n/hook <webhook url>: also post alerts to Discord or Slack\n/report yourdomain.com: PDF security report (sent monthly too)\n\nFull report with fix steps: frontwarden.pages.dev\nSupport: @pedi_eth`;
async function handleCommand(env, chat, text, from) {
  const m = text.trim().match(/^\/(\w+)(?:@\w+)?(?:\s+([\s\S]*))?$/); if (!m) return null;
  const cmd = m[1].toLowerCase(), arg = (m[2] || "").trim();
  const ckey = "chat:" + chat; const c = await getJ(env, ckey, { domains: [] });
  if (cmd === "start" || cmd === "help") {
    if (arg === "fix") return `Thanks for reaching out about hardening your domain.\n\nSend <code>/fix yourdomain.com</code> plus anything we should know, and we'll reply here. You can also email pedi.eth.dao@gmail.com or message @pedi_eth.`;
    return `<b>Frontwarden alerts</b>\n\n${esc(HELP)}`;
  }
  if (cmd === "report") { const d = cleanDomain(arg) || c.domains[0]; if (!d) return "Send <code>/report yourdomain.com</code>"; return `📄 Security report for ${esc(d)}:\nhttps://frontwarden.pages.dev/report/${d}\n\nOpen it and tap Download PDF.`; }
  if (cmd === "hook") {
    if (!arg) return c.hook ? `Alerts are also posted to your ${c.hook.includes("slack") ? "Slack" : "Discord"} webhook. Send <code>/hook off</code> to remove it.` : "Send <code>/hook https://discord.com/api/webhooks/...</code> (or a Slack incoming webhook URL) to also post alerts to your team channel. Tip: send it in a private chat with the bot, the URL is a secret.";
    if (arg.toLowerCase() === "off") { delete c.hook; await putJ(env, ckey, c); return "Webhook removed. Alerts go to this chat only."; }
    if (!HOOK_RE.test(arg)) return "That doesn't look like a Discord or Slack webhook URL. Discord: Server Settings → Integrations → Webhooks → Copy URL.";
    const ok = await postHook(arg, "✅ Frontwarden connected. Domain alerts for this team will be posted here.");
    if (!ok) return "I couldn't post to that webhook. Check the URL and try again.";
    c.hook = arg; await putJ(env, ckey, c); return "Connected. A test message was posted to your channel, and every alert for this chat's domains will be posted there too.";
  }
  if (cmd === "fix") {
    const list = await getJ(env, "fixreq", []); list.push({ chat, from: from?.username || from?.first_name || null, text: arg.slice(0, 500), at: new Date().toISOString() }); await putJ(env, "fixreq", list.slice(-200));
    if (env.ADMIN_CHAT_ID) await send(env, env.ADMIN_CHAT_ID, `🛠 <b>Fix request</b> from ${esc(from?.username ? "@" + from.username : from?.first_name || "unknown")} (chat ${chat}):\n${esc(arg || "(no details)")}`);
    return "Got it. We'll reply here shortly. For anything urgent: @pedi_eth or pedi.eth.dao@gmail.com.";
  }
  if (cmd === "list") return c.domains.length ? `This chat watches:\n${c.domains.map(d => "• " + esc(d)).join("\n")}` : "This chat isn't watching anything yet. Send /watch yourdomain.com";
  if (cmd === "watch" || cmd === "unwatch" || cmd === "status") {
    const d = cleanDomain(arg); if (!d) return `Send a domain, like <code>/${cmd} app.yourprotocol.xyz</code>`;
    if (cmd === "unwatch") {
      if (!c.domains.includes(d)) return `This chat isn't watching ${esc(d)}.`;
      c.domains = c.domains.filter(x => x !== d); await putJ(env, ckey, c);
      const rec = await getJ(env, "dom:" + d); if (rec) { rec.chats = rec.chats.filter(x => x !== chat); if (rec.chats.length) await putJ(env, "dom:" + d, rec); else { await env.KV.delete("dom:" + d); await env.KV.delete("lk:" + d); await putJ(env, "doms", (await domList(env)).filter(x => x !== d)); } }
      return `Stopped watching ${esc(d)}.`;
    }
    if (cmd === "status") {
      const rec = await getJ(env, "dom:" + d);
      if (!rec || !rec.snap) return `${esc(d)} isn't watched yet. Send /watch ${esc(d)}`;
      return summary(rec.snap, `${d} · last change seen ${new Date(rec.snap.at).toISOString().slice(0, 16).replace("T", " ")} UTC`) + (rec.snap.medium?.length ? `\nNotes: ${esc(rec.snap.medium.join("; "))}` : "");
    }
    // watch
    if (c.domains.includes(d)) return `Already watching ${esc(d)}. /status ${esc(d)} shows the latest snapshot.`;
    { const lim = chatLimit(env, chat); if (c.domains.length >= lim) return `This chat already watches ${lim} domains (${c.domains.map(esc).join(", ")}). /unwatch one first.`; }
    const doms = await domList(env);
    if (!doms.includes(d) && doms.length >= MAX_DOMAINS) return "We're at capacity for early access. Message @pedi_eth to get on the list.";
    const exists = await domainExists(regDomain(d) === d || apex(d) === d ? d : apex(d));
    if (exists === false) return `${esc(d)} doesn't exist in DNS (NXDOMAIN). Check the spelling.`;
    let rec = await getJ(env, "dom:" + d);
    if (!rec || !rec.snap) { const snap = await snapshot(d, env, null); rec = { chats: [], snap, since: Date.now() }; }
    if (!rec.chats.includes(chat)) rec.chats.push(chat);
    await putJ(env, "dom:" + d, rec);
    if (!doms.includes(d)) { doms.push(d); doms.sort(); await putJ(env, "doms", doms); }
    c.domains.push(d); await putJ(env, ckey, c);
    const every = Math.max(5, doms.length * 5);
    return `✅ Watching <b>${esc(d)}</b>. First snapshot:\n\n${summary(rec.snap, d)}\n\n${rec.snap.drainer?.length ? "⚠ Drainer signatures already present: " + esc(rec.snap.drainer.map(x => x.detail).join("; ")) + "\n\n" : ""}I re-check about every ${every} minutes and alert here on any change.`;
  }
  return null;
}

function safeEq(a, b) {
  const x = new TextEncoder().encode(a), y = new TextEncoder().encode(b);
  if (x.length !== y.length) return false;
  if (crypto.subtle.timingSafeEqual) return crypto.subtle.timingSafeEqual(x, y);
  let r = 0; for (let i = 0; i < x.length; i++) r |= x[i] ^ y[i]; return r === 0;
}
// webhook secret for /tg2 (new bot @frontwarden_bot), derived from WEBHOOK_SECRET so it differs from the old bot's
async function tgSecret2(env) {
  const h = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("frontwarden_bot:/tg2:" + env.WEBHOOK_SECRET));
  return [...new Uint8Array(h)].map(b => b.toString(16).padStart(2, "0")).join("");
}

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url); CS_KEY = env.CERTSPOTTER_KEY || null;
    const cors = { "content-type": "application/json", "access-control-allow-origin": "*" };
    if (url.pathname === "/health") return new Response(JSON.stringify({ ok: true, service: "Frontwarden monitor", bot: !!(await env.KV.get("webhook-ok")), alerts: !!env.TG_TOKEN, domains: (await domList(env)).length }), { headers: { ...cors, "cache-control": "public, max-age=30" } });
    // old bot @unhijack_alerts_bot still points at /tg: acknowledge and drop (no processing, no reply) so Telegram stops retrying
    if (url.pathname === "/tg" && req.method === "POST") return new Response(null, { status: 200 });
    if (url.pathname === "/tg2" && req.method === "POST") {
      if (!env.WEBHOOK_SECRET || !safeEq(req.headers.get("x-telegram-bot-api-secret-token") || "", await tgSecret2(env))) return new Response("forbidden", { status: 403 });
      const u = await req.json().catch(() => null); const msg = u && (u.message || u.channel_post);
      if (!(await env.KV.get("webhook-ok"))) ctx.waitUntil(env.KV.put("webhook-ok", "1"));
      if (!msg || !msg.text || !msg.text.startsWith("/")) return new Response("ok");
      const chat = msg.chat.id;
      let reply;
      try { reply = await handleCommand(env, chat, msg.text, msg.from); } catch (e) { console.log("cmd error", e && e.stack); reply = "Something went wrong on our side. Please try again in a minute."; }
      if (!reply) return new Response("ok");
      // reply inline (works even before TG_TOKEN is set)
      return new Response(JSON.stringify({ method: "sendMessage", chat_id: chat, text: reply, parse_mode: "HTML", disable_web_page_preview: true }), { headers: { "content-type": "application/json" } });
    }
    // move @frontwarden_bot's webhook to THIS Worker's /tg2 (needed when the Worker is renamed or moved).
    // GET shows the current webhook, POST sets it. Gated by WEBHOOK_SECRET; the bot token is never echoed.
    if (url.pathname === "/admin/webhook" && env.WEBHOOK_SECRET && env.TG_TOKEN && safeEq(url.searchParams.get("k") || "", env.WEBHOOK_SECRET)) {
      const api = (m, body) => fetch(`https://api.telegram.org/bot${env.TG_TOKEN}/${m}`, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) } : undefined).then(r => r.json()).catch(e => ({ ok: false, description: String(e && e.message) }));
      const pub = (i) => (i && i.ok && i.result) ? { url: i.result.url || "", pending: i.result.pending_update_count || 0, last_error: i.result.last_error_message || null, allowed_updates: i.result.allowed_updates || null } : { error: (i && i.description) || "unavailable" };
      const before = await api("getWebhookInfo");
      if (req.method !== "POST") return new Response(JSON.stringify({ current: pub(before) }), { headers: cors });
      const body = { url: url.origin + "/tg2", secret_token: await tgSecret2(env), drop_pending_updates: false };
      if (before && before.result && Array.isArray(before.result.allowed_updates)) body.allowed_updates = before.result.allowed_updates;
      const set = await api("setWebhook", body);
      const after = await api("getWebhookInfo");
      return new Response(JSON.stringify({ set: !!(set && set.ok), error: set && set.ok ? null : (set && set.description) || "failed", before: pub(before), after: pub(after) }), { headers: cors });
    }
    if (url.pathname === "/admin/run" && env.WEBHOOK_SECRET && url.searchParams.get("k") === env.WEBHOOK_SECRET) {
      return new Response(JSON.stringify(await cron(env, +(url.searchParams.get("t") || Date.now()))), { headers: cors });
    }
    if (url.pathname === "/admin/test-alert" && env.WEBHOOK_SECRET && url.searchParams.get("k") === env.WEBHOOK_SECRET && env.ADMIN_CHAT_ID) {
      const d = cleanDomain(url.searchParams.get("d") || "example.xyz");
      const a = { type: "ns", head: "Nameservers changed", detail: "TEST ALERT (simulated): ada.ns.cloudflare.com, bob.ns.cloudflare.com → ns1.unknown-ns.net, ns2.unknown-ns.net" };
      const r = await send(env, env.ADMIN_CHAT_ID, alertText(d, a));
      return new Response(JSON.stringify({ sent: r.ok, err: r.ok ? null : r.description }), { headers: cors });
    }
    if (url.pathname === "/admin/snap" && env.WEBHOOK_SECRET && url.searchParams.get("k") === env.WEBHOOK_SECRET) {
      const d = cleanDomain(url.searchParams.get("d")); const s = await snapshot(d, env, null);
      return new Response(JSON.stringify(s), { headers: cors });
    }
    return Response.redirect("https://t.me/frontwarden_bot", 302);
  },
  async scheduled(ev, env, ctx) {
  ctx.waitUntil(fetch("https://x402-weather-agent.onrender.com/health", { headers: { "user-agent": "x402-keepwarm" } }).catch(() => {})); CS_KEY = env.CERTSPOTTER_KEY || null; ctx.waitUntil(cron(env, ev.scheduledTime).then(r => console.log(JSON.stringify(r))).catch(e => console.log("cron error", e && e.stack))); },
};
