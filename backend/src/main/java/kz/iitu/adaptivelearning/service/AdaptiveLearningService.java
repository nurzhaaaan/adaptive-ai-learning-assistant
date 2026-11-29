package kz.iitu.adaptivelearning.service;
import kz.iitu.adaptivelearning.entity.*;
import kz.iitu.adaptivelearning.repository.*;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
@Service
public class AdaptiveLearningService {
 private final TopicProgressRepository progressRepo; private final RecommendationRepository recRepo;
 public AdaptiveLearningService(TopicProgressRepository progressRepo, RecommendationRepository recRepo){this.progressRepo=progressRepo;this.recRepo=recRepo;}
 public Adaptation adapt(User user,Topic topic,int score){return adapt(user,topic,score,Difficulty.EASY,true);}
 public Adaptation adapt(User user,Topic topic,int score,Difficulty attempted,boolean diagnostic){
  TopicProgress p=progressRepo.findByUserIdAndTopicId(user.getId(),topic.getId()).orElseGet(TopicProgress::new);
  if(diagnostic && p.getStatus()!=ProgressStatus.NOT_STARTED)return new Adaptation(p.getCurrentDifficulty(),p.getStatus(),"Existing learning progress preserved.");
  Decision d=decide(p.getMasteryScore(),p.getStatus()!=ProgressStatus.NOT_STARTED,score,attempted,diagnostic);
  p.setUser(user);p.setTopic(topic);p.setMasteryScore(d.mastery());p.setCurrentDifficulty(d.difficulty());p.setStatus(d.status());p.setUpdatedAt(LocalDateTime.now());progressRepo.save(p);
  String type=d.status()==ProgressStatus.MASTERED?"ADVANCE":d.status()==ProgressStatus.REVIEW_REQUIRED?"REVIEW":"PRACTICE";
  String message="Latest score: "+score+"%. Estimated mastery: "+d.mastery()+"%. Next difficulty: "+d.difficulty()+". "+(type.equals("ADVANCE")?"Continue to the next topic.":type.equals("REVIEW")?"Review the lesson before retrying.":"Practice at the recommended level.");
  Recommendation r=new Recommendation();r.setUser(user);r.setTopic(topic);r.setTitle(type);r.setMessage(message);r.setType(type);recRepo.save(r);
  return new Adaptation(d.difficulty(),d.status(),message);
 }
 public static Decision decide(int previous,boolean assessed,int score,Difficulty attempted,boolean diagnostic){
  int bounded=Math.max(0,Math.min(100,score));
  int evidence= (int)Math.round(bounded*(attempted==Difficulty.EASY?0.65:attempted==Difficulty.MEDIUM?0.85:1.0));
  int mastery=assessed?(int)Math.round(previous*0.35+evidence*0.65):evidence;
  Difficulty next=attempted;
  if(bounded<50)next=attempted==Difficulty.HARD?Difficulty.MEDIUM:Difficulty.EASY;
  else if(bounded>=80)next=attempted==Difficulty.EASY?Difficulty.MEDIUM:Difficulty.HARD;
  boolean mastered=!diagnostic&&attempted==Difficulty.HARD&&bounded>=80&&mastery>=80;
  return new Decision(mastery,next,mastered?ProgressStatus.MASTERED:bounded<50?ProgressStatus.REVIEW_REQUIRED:ProgressStatus.IN_PROGRESS);
 }
 public record Decision(int mastery,Difficulty difficulty,ProgressStatus status){}
 public record Adaptation(Difficulty difficulty,ProgressStatus status,String recommendation){}
}
