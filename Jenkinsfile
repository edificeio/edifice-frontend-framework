#!/usr/bin/env groovy

pipeline {
  agent any

  parameters {
    string(name: 'NPM_TAG', defaultValue: '', description: 'Override du tag npm (vide = latest sur main, nom de la branche sinon)')
  }

  environment {
    NPM_TOKEN = credentials('npm-token')
  }

  stages {
    stage('Init') {
      steps {
        sh './scripts/publish.sh clean init'
      }
    }
    
    stage('Build') {
      steps {
        sh './scripts/publish.sh build'
      }
    }

    stage('Version') {
      steps {
        // Set the version and pack once: npmjs and Nexus must receive the same archives
        sh './scripts/publish.sh version pack'
      }
    }

    stage('Publish npmjs') {
      steps {
        configFileProvider([configFile(fileId: '.npmrc-infra-front', variable: 'NPMRC')]) {
          sh 'cp $NPMRC .npmrc'
          sh './scripts/publish.sh push'
        }
      }
    }

    // TODO(ENABLING-1452): make Nexus blocking once consumers read @edifice.io from it
    stage('Publish Nexus') {
      steps {
        // Transition: a Nexus failure marks the build unstable without undoing npmjs
        catchError(buildResult: 'UNSTABLE', stageResult: 'FAILURE') {
          // Read here, not in a global environment: a missing credential must not block npmjs
          withCredentials([usernamePassword(credentialsId: 'nexus-npm-publish', usernameVariable: 'NEXUS_NPM_USR', passwordVariable: 'NEXUS_NPM_PSW')]) {
            configFileProvider([configFile(fileId: '.npmrc-infra-front-nexus', variable: 'NPMRC')]) {
              sh 'cp $NPMRC .npmrc'
              // Nexus uses basic auth: NPM_TOKEN carries base64(user:password) for _auth;
              // set +x keeps it out of the log (Jenkins only masks the raw password)
              sh 'set +x; export NPM_TOKEN=$(printf "%s:%s" "$NEXUS_NPM_USR" "$NEXUS_NPM_PSW" | base64 | tr -d "\\n") && ./scripts/publish.sh push'
            }
          }
        }
      }
    }
  }

  post {
    always {
      cleanWs()
    }
  }
}

