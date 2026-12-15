import { Column, Entity, Index } from "typeorm";
import { VersionedBaseEntity } from "../../../common/entities/base.entity";
import { FeedbackCategory, FeedbackStatus } from "../feedback.constant";

@Entity("feedback")
@Index("uq_feedback_request_id", ["request_id"], { unique: true })
@Index("idx_feedback_status_created", ["status", "created_at"])
export class Feedback extends VersionedBaseEntity {
  @Column({ type: "uuid" }) request_id: string;
  @Column({ type: "varchar", length: 64 }) creation_hash: string;
  @Column({ type: "uuid", nullable: true }) sender_user_id: string | null;
  @Column({ type: "varchar", length: 100 }) sender_name: string;
  @Column({ type: "varchar", length: 254, nullable: true }) sender_email:
    string | null;
  @Column({ type: "varchar", length: 16 }) category: FeedbackCategory;
  @Column({ type: "varchar", length: 120 }) title: string;
  @Column({ type: "text" }) content: string;
  @Column({ type: "varchar", length: 16, default: FeedbackStatus.NEW })
  status: FeedbackStatus;
  @Column({ type: "text", default: "" }) admin_note: string;
  @Column({ type: "uuid", nullable: true }) handled_by_id: string | null;
}
