import {
  ProjectCreated
} from "../generated/EscrowFactory/EscrowFactory"

import {
  ProjectAccepted,
  MilestoneSubmitted,
  RevisionRequested,
  MilestoneApproved,
  AutoReleased,
  DisputeRaised,
  DisputeResolved,
  AbandonmentTriggered,
  MutualSettled,
  ProjectEscrow as ProjectEscrowContract
} from "../generated/templates/ProjectEscrow/ProjectEscrow"

import { ProjectEscrow } from "../generated/templates"

import {
  Project,
  Milestone,
  Submission,
  Dispute,
  FreelancerStats,
  ClientStats,
  EscrowToProject
} from "../generated/schema"

import { BigInt, Bytes, Address } from "@graphprotocol/graph-ts"

/**
 * Helper: checkProjectCompletion
 * Queries the contract state to determine if all milestones are approved.
 * If they are, updates project status to COMPLETED and updates related stats.
 */
function checkProjectCompletion(projectId: string, escrowAddress: Address, timestamp: BigInt): void {
  let project = Project.load(projectId)
  if (project == null) return
  
  let contract = ProjectEscrowContract.bind(escrowAddress)
  let totalMilestonesCall = contract.try_totalMilestones()
  let approvedMilestonesCall = contract.try_approvedMilestones()
  
  if (!totalMilestonesCall.reverted && !approvedMilestonesCall.reverted) {
    let totalMilestones = totalMilestonesCall.value
    let approvedMilestones = approvedMilestonesCall.value
    
    if (approvedMilestones.equals(totalMilestones)) {
      project.status = "COMPLETED"
      project.completedAt = timestamp
      project.save()
      
      // Update FreelancerStats completedProjects
      if (project.freelancer != null) {
        let freelancerStatsId = project.freelancer!.toHex()
        let freelancerStats = FreelancerStats.load(freelancerStatsId)
        if (freelancerStats != null) {
          freelancerStats.completedProjects = freelancerStats.completedProjects.plus(BigInt.fromI32(1))
          freelancerStats.lastUpdatedAt = timestamp
          freelancerStats.save()
        }
      }
      
      // Update ClientStats completedProjects
      let clientStatsId = project.client.toHex()
      let clientStats = ClientStats.load(clientStatsId)
      if (clientStats != null) {
        clientStats.completedProjects = clientStats.completedProjects.plus(BigInt.fromI32(1))
        clientStats.lastUpdatedAt = timestamp
        clientStats.save()
      }
    }
  }
}

/**
 * HANDLER: handleProjectCreated
 * Triggers when a new project is created via EscrowFactory.createProject()
 * Creates a new Project entity and instantiates the ProjectEscrow template
 * to monitor the newly deployed escrow contract for all related events.
 */
export function handleProjectCreated(event: ProjectCreated): void {
  // ID Strategy: Use projectId as the entity ID (converted to string)
  let projectId = event.params.projectId.toString()
  
  // Create new Project entity
  let project = new Project(projectId)
  
  project.projectId = event.params.projectId
  project.escrowAddress = event.params.escrowAddress
  project.client = event.params.client
  project.freelancer = null // Will be set when freelancer accepts
  project.token = Address.fromString("0x0000000000000000000000000000000000000000") // Will be fetched from contract if needed
  project.totalAmount = event.params.amount
  project.status = "CREATED"
  project.ipfsBriefHash = event.params.ipfsHash
  project.reviewWindow = BigInt.fromI32(0) // Will be fetched from contract if needed
  project.createdAt = event.block.timestamp
  project.completedAt = null
  project.refundAmount = null
  
  project.save()

  // Save the lookup mapping from Escrow Address to Project ID
  let escrowToProject = new EscrowToProject(event.params.escrowAddress.toHex())
  escrowToProject.projectId = projectId
  escrowToProject.save()
  
  // Create ClientStats if it doesn't exist
  let clientStatsId = event.params.client.toHex()
  let clientStats = ClientStats.load(clientStatsId)
  
  if (clientStats == null) {
    clientStats = new ClientStats(clientStatsId)
    clientStats.totalProjects = BigInt.fromI32(1)
    clientStats.totalSpent = event.params.amount
    clientStats.completedProjects = BigInt.fromI32(0)
    clientStats.disputesRaised = BigInt.fromI32(0)
    clientStats.disputesWon = BigInt.fromI32(0)
  } else {
    clientStats.totalProjects = clientStats.totalProjects.plus(BigInt.fromI32(1))
    clientStats.totalSpent = clientStats.totalSpent.plus(event.params.amount)
  }
  
  clientStats.lastUpdatedAt = event.block.timestamp
  clientStats.save()
  
  // Instantiate ProjectEscrow template to monitor this contract for all events
  ProjectEscrow.create(event.params.escrowAddress)
}

/**
 * HANDLER: handleProjectAccepted
 * Triggers when freelancer calls acceptProject()
 * Updates the Project entity with freelancer address and changes status to ACTIVE
 */
export function handleProjectAccepted(event: ProjectAccepted): void {
  let escrowAddress = event.address.toHex()
  let escrowToProject = EscrowToProject.load(escrowAddress)
  
  if (escrowToProject != null) {
    let project = Project.load(escrowToProject.projectId)
    if (project != null) {
      project.freelancer = event.params.freelancer
      project.status = "ACTIVE"
      project.save()
      
      // Create or update FreelancerStats
      let freelancerStatsId = event.params.freelancer.toHex()
      let freelancerStats = FreelancerStats.load(freelancerStatsId)
      
      if (freelancerStats == null) {
        freelancerStats = new FreelancerStats(freelancerStatsId)
        freelancerStats.totalProjects = BigInt.fromI32(1)
        freelancerStats.totalEarned = BigInt.fromI32(0)
        freelancerStats.completedProjects = BigInt.fromI32(0)
        freelancerStats.disputesRaised = BigInt.fromI32(0)
        freelancerStats.disputesWon = BigInt.fromI32(0)
      } else {
        freelancerStats.totalProjects = freelancerStats.totalProjects.plus(BigInt.fromI32(1))
      }
      
      freelancerStats.lastUpdatedAt = event.block.timestamp
      freelancerStats.save()
    }
  }
}

/**
 * HANDLER: handleMilestoneSubmitted
 * Triggers when freelancer calls submitMilestone()
 * Creates a Submission entity and updates the related Milestone
 */
export function handleMilestoneSubmitted(event: MilestoneSubmitted): void {
  let escrowAddress = event.address.toHex()
  let milestoneId = event.params.id
  
  // ID Strategy for Milestone: "{escrowAddress}-{milestoneId}"
  let milestoneEntityId = escrowAddress + "-" + milestoneId.toString()
  let milestone = Milestone.load(milestoneEntityId)
  
  // If milestone doesn't exist, create it
  if (milestone == null) {
    milestone = new Milestone(milestoneEntityId)
    milestone.milestoneId = milestoneId
    
    // Set project reference using the lookup map
    let escrowToProject = EscrowToProject.load(escrowAddress)
    if (escrowToProject != null) {
      milestone.project = escrowToProject.projectId
    } else {
      milestone.project = ""
    }
    
    milestone.percentage = BigInt.fromI32(0)
    milestone.amount = BigInt.fromI32(0)
    
    // Safely query the exact percentages and amounts from the contract
    let contract = ProjectEscrowContract.bind(event.address)
    let milestoneCall = contract.try_milestones(milestoneId)
    if (!milestoneCall.reverted) {
      milestone.percentage = milestoneCall.value.value1
      milestone.amount = milestoneCall.value.value2
    }
    
    milestone.updateCount = BigInt.fromI32(1)
    milestone.autoApproved = false
  } else {
    // Increment update count for revisions
    milestone.updateCount = milestone.updateCount.plus(BigInt.fromI32(1))
  }
  
  milestone.status = "PENDING"
  milestone.submissionHash = event.params.ipfsHash
  milestone.submittedAt = event.block.timestamp
  milestone.save()
  
  // Create Submission entity
  // ID Strategy: "{escrowAddress}-{milestoneId}-{updateCount}"
  let submissionId = escrowAddress + "-" + milestoneId.toString() + "-" + milestone.updateCount.toString()
  let submission = new Submission(submissionId)
  
  submission.milestone = milestoneEntityId
  
  let escrowToProject = EscrowToProject.load(escrowAddress)
  if (escrowToProject != null) {
    submission.project = escrowToProject.projectId
  } else {
    submission.project = ""
  }
  
  submission.ipfsHash = event.params.ipfsHash
  submission.updateCount = milestone.updateCount
  submission.timestamp = event.block.timestamp
  submission.save()
}

/**
 * HANDLER: handleRevisionRequested
 * Triggers when client requests revisions on a submission
 * Updates Milestone status to REVISION_REQUESTED and stores feedback hash
 */
export function handleRevisionRequested(event: RevisionRequested): void {
  let escrowAddress = event.address.toHex()
  let milestoneId = event.params.id
  
  // ID Strategy: "{escrowAddress}-{milestoneId}"
  let milestoneEntityId = escrowAddress + "-" + milestoneId.toString()
  let milestone = Milestone.load(milestoneEntityId)
  
  if (milestone != null) {
    milestone.status = "REVISION_REQUESTED"
    milestone.revisionHash = event.params.feedbackHash
    milestone.save()
  }
}

/**
 * HANDLER: handleMilestoneApproved
 * Triggers when client approves a milestone submission
 * Updates Milestone status to APPROVED, stores approval timestamp,
 * and increments FreelancerStats totalEarned
 */
export function handleMilestoneApproved(event: MilestoneApproved): void {
  let escrowAddress = event.address.toHex()
  let milestoneId = event.params.id
  
  // ID Strategy: "{escrowAddress}-{milestoneId}"
  let milestoneEntityId = escrowAddress + "-" + milestoneId.toString()
  let milestone = Milestone.load(milestoneEntityId)
  
  if (milestone != null) {
    milestone.status = "APPROVED"
    milestone.approvedAt = event.block.timestamp
    milestone.autoApproved = false
    milestone.save()
    
    // Find the project to get freelancer address
    let projectId = milestone.project
    let project = Project.load(projectId)
    
    if (project != null && project.freelancer != null) {
      // Update FreelancerStats
      let freelancerStatsId = project.freelancer!.toHex()
      let freelancerStats = FreelancerStats.load(freelancerStatsId)
      
      if (freelancerStats != null) {
        freelancerStats.totalEarned = freelancerStats.totalEarned.plus(milestone.amount)
        freelancerStats.lastUpdatedAt = event.block.timestamp
        freelancerStats.save()
      }
      
      // Perform automated checks to see if the overall project has been completed
      checkProjectCompletion(projectId, event.address, event.block.timestamp)
    }
  }
}

/**
 * HANDLER: handleMilestoneAutoApproved
 * Triggers when a milestone is automatically approved (auto-release mechanism)
 * Similar to handleMilestoneApproved but marks milestone as AUTO_APPROVED
 */
export function handleMilestoneAutoApproved(event: AutoReleased): void {
  let escrowAddress = event.address.toHex()
  let milestoneId = event.params.id
  
  // ID Strategy: "{escrowAddress}-{milestoneId}"
  let milestoneEntityId = escrowAddress + "-" + milestoneId.toString()
  let milestone = Milestone.load(milestoneEntityId)
  
  if (milestone != null) {
    milestone.status = "APPROVED"
    milestone.approvedAt = event.block.timestamp
    milestone.autoApproved = true
    milestone.save()
    
    // Find the project to get freelancer address
    let projectId = milestone.project
    let project = Project.load(projectId)
    
    if (project != null && project.freelancer != null) {
      // Update FreelancerStats
      let freelancerStatsId = project.freelancer!.toHex()
      let freelancerStats = FreelancerStats.load(freelancerStatsId)
      
      if (freelancerStats != null) {
        freelancerStats.totalEarned = freelancerStats.totalEarned.plus(milestone.amount)
        freelancerStats.lastUpdatedAt = event.block.timestamp
        freelancerStats.save()
      }
      
      // Perform automated checks to see if the overall project has been completed
      checkProjectCompletion(projectId, event.address, event.block.timestamp)
    }
  }
}

/**
 * HANDLER: handleDisputeRaised
 * Triggers when a dispute is raised on a milestone by client or freelancer
 * Creates a new Dispute entity with status RAISED
 * Increments dispute counters in both party's stats
 */
export function handleDisputeRaised(event: DisputeRaised): void {
  let escrowAddress = event.address.toHex()
  let milestoneId = event.params.id
  
  // ID Strategy: "{escrowAddress}-{milestoneId}-dispute"
  let disputeId = escrowAddress + "-" + milestoneId.toString() + "-dispute"
  let dispute = new Dispute(disputeId)
  
  let milestoneEntityId = escrowAddress + "-" + milestoneId.toString()
  let milestone = Milestone.load(milestoneEntityId)
  
  dispute.milestone = milestoneEntityId
  
  let escrowToProject = EscrowToProject.load(escrowAddress)
  if (escrowToProject != null) {
    dispute.project = escrowToProject.projectId
  } else {
    dispute.project = ""
  }
  
  dispute.raisedBy = event.params.by
  dispute.reasonHash = event.params.reasonHash
  dispute.status = "RAISED"
  dispute.raisedAt = event.block.timestamp
  dispute.resolvedAt = null
  dispute.freelancerShare = null
  dispute.clientShare = null
  dispute.save()
  
  // Update milestone status to DISPUTE
  if (milestone != null) {
    milestone.status = "DISPUTE"
    milestone.save()
  }
  
  // Increment dispute counters
  let projectId: string | null = null
  if (milestone != null) {
    projectId = milestone.project
  }
  let project: Project | null = null
  if (projectId != null) {
    project = Project.load(projectId)
  }
  
  if (project != null) {
    let freelancer = project.freelancer
    if (freelancer != null && event.params.by.equals(freelancer)) {
      // Freelancer raised the dispute
      let freelancerStatsId = freelancer.toHex()
      let freelancerStats = FreelancerStats.load(freelancerStatsId)
      if (freelancerStats != null) {
        freelancerStats.disputesRaised = freelancerStats.disputesRaised.plus(BigInt.fromI32(1))
        freelancerStats.lastUpdatedAt = event.block.timestamp
        freelancerStats.save()
      }
    } else if (event.params.by.equals(project.client)) {
      // Client raised the dispute
      let clientStatsId = project.client.toHex()
      let clientStats = ClientStats.load(clientStatsId)
      if (clientStats != null) {
        clientStats.disputesRaised = clientStats.disputesRaised.plus(BigInt.fromI32(1))
        clientStats.lastUpdatedAt = event.block.timestamp
        clientStats.save()
      }
    }
  }
}

/**
 * HANDLER: handleDisputeResolved
 * Triggers when a dispute is resolved by the arbiter
 * Updates Dispute entity with resolution details and winner shares
 * Updates Milestone status back to appropriate state
 * Updates party stats based on dispute outcome
 */
export function handleDisputeResolved(event: DisputeResolved): void {
  let escrowAddress = event.address.toHex()
  let milestoneId = event.params.id
  
  // ID Strategy: "{escrowAddress}-{milestoneId}-dispute"
  let disputeId = escrowAddress + "-" + milestoneId.toString() + "-dispute"
  let dispute = Dispute.load(disputeId)
  
  if (dispute != null) {
    dispute.status = "RESOLVED"
    dispute.freelancerShare = event.params.freelancerShare
    dispute.clientShare = event.params.clientShare
    dispute.resolvedAt = event.block.timestamp
    dispute.save()
  }
  
  // Update milestone status
  let milestoneEntityId = escrowAddress + "-" + milestoneId.toString()
  let milestone = Milestone.load(milestoneEntityId)
  
  if (milestone != null) {
    // If freelancer received more, mark as approved; otherwise client won
    if (event.params.freelancerShare.gt(event.params.clientShare)) {
      milestone.status = "APPROVED"
      
      // Since freelancer won, update freelancerStats totalEarned
      let projectId = milestone.project
      let project = Project.load(projectId)
      if (project != null && project.freelancer != null) {
        let freelancerStatsId = project.freelancer!.toHex()
        let freelancerStats = FreelancerStats.load(freelancerStatsId)
        if (freelancerStats != null) {
          freelancerStats.totalEarned = freelancerStats.totalEarned.plus(event.params.freelancerShare)
          freelancerStats.lastUpdatedAt = event.block.timestamp
          freelancerStats.save()
        }
      }
    } else {
      milestone.status = "REVISION_REQUESTED" // Client won, needs resubmission
    }
    milestone.save()
    
    // Check project completion
    checkProjectCompletion(milestone.project, event.address, event.block.timestamp)
  }
  
  // Update stats based on outcome
  let projectId: string | null = null
  if (milestone != null) {
    projectId = milestone.project
  }
  let project: Project | null = null
  if (projectId != null) {
    project = Project.load(projectId)
  }
  
  if (project != null && dispute != null) {
    // Determine winner and loser
    if (event.params.freelancerShare.gt(event.params.clientShare)) {
      // Freelancer won
      let freelancer = project.freelancer
      if (freelancer != null) {
        let freelancerStatsId = freelancer.toHex()
        let freelancerStats = FreelancerStats.load(freelancerStatsId)
        if (freelancerStats != null) {
          freelancerStats.disputesWon = freelancerStats.disputesWon.plus(BigInt.fromI32(1))
          freelancerStats.lastUpdatedAt = event.block.timestamp
          freelancerStats.save()
        }
      }
    } else if (event.params.clientShare.gt(event.params.freelancerShare)) {
      // Client won
      let clientStatsId = project.client.toHex()
      let clientStats = ClientStats.load(clientStatsId)
      if (clientStats != null) {
        clientStats.disputesWon = clientStats.disputesWon.plus(BigInt.fromI32(1))
        clientStats.lastUpdatedAt = event.block.timestamp
        clientStats.save()
      }
    }
  }
}

/**
 * HANDLER: handleMutualSettled
 * Triggers when client and freelancer mutually agree to split funds for a milestone
 * Updates Dispute entity if one was raised, marks Milestone status as APPROVED,
 * and updates freelancer total earned cross-referencing freelancerShare.
 */
export function handleMutualSettled(event: MutualSettled): void {
  let escrowAddress = event.address.toHex()
  let milestoneId = event.params.id
  
  // ID Strategy: "{escrowAddress}-{milestoneId}-dispute"
  let disputeId = escrowAddress + "-" + milestoneId.toString() + "-dispute"
  let dispute = Dispute.load(disputeId)
  
  if (dispute != null) {
    dispute.status = "RESOLVED"
    dispute.freelancerShare = event.params.freelancerShare
    dispute.clientShare = event.params.clientShare
    dispute.resolvedAt = event.block.timestamp
    dispute.save()
  }
  
  // Update milestone status
  let milestoneEntityId = escrowAddress + "-" + milestoneId.toString()
  let milestone = Milestone.load(milestoneEntityId)
  
  if (milestone != null) {
    milestone.status = "APPROVED"
    milestone.save()
    
    // Update freelancer total earned
    let projectId = milestone.project
    let project = Project.load(projectId)
    if (project != null && project.freelancer != null) {
      let freelancerStatsId = project.freelancer!.toHex()
      let freelancerStats = FreelancerStats.load(freelancerStatsId)
      if (freelancerStats != null) {
        freelancerStats.totalEarned = freelancerStats.totalEarned.plus(event.params.freelancerShare)
        freelancerStats.lastUpdatedAt = event.block.timestamp
        freelancerStats.save()
      }
    }
    
    // Check project completion
    checkProjectCompletion(milestone.project, event.address, event.block.timestamp)
  }
}

/**
 * HANDLER: handleProjectAbandoned
 * Triggers when a project is abandoned (usually due to lack of freelancer action)
 * Updates Project status to ABANDONED and stores the refund amount
 * Updates ClientStats to reflect the refund
 */
export function handleProjectAbandoned(event: AbandonmentTriggered): void {
  let escrowAddress = event.address.toHex()
  
  // Find the project associated with this escrow
  let escrowToProject = EscrowToProject.load(escrowAddress)
  
  if (escrowToProject != null) {
    let project = Project.load(escrowToProject.projectId)
    if (project != null) {
      project.status = "ABANDONED"
      project.refundAmount = event.params.refundedAmount
      project.save()
      
      // Update ClientStats
      let clientStatsId = project.client.toHex()
      let clientStats = ClientStats.load(clientStatsId)
      if (clientStats != null) {
        // Subtract the refunded amount from total spent
        clientStats.totalSpent = clientStats.totalSpent.minus(event.params.refundedAmount)
        clientStats.lastUpdatedAt = event.block.timestamp
        clientStats.save()
      }
    }
  }
}
