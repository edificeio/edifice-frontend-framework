#!/usr/bin/env groovy

pipeline {
  agent any

  parameters {
    string(name: 'NPM_TAG', defaultValue: '', description: 'Override du tag npm (vide = latest sur main, nom de la branche sinon)')
  }

  environment {
    NPM_TOKEN = credentials('npm-token')
    // Username/password credential: exposes NEXUS_NPM_USR and NEXUS_NPM_PSW
    NEXUS_NPM = credentials('nexus-npm-publish')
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
        // Set the version once: npmjs and Nexus must receive the same one
        sh './scripts/publish.sh version'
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
          configFileProvider([configFile(fileId: '.npmrc-infra-front-nexus', variable: 'NPMRC')]) {
            sh 'cp $NPMRC .npmrc'
            // Nexus uses basic auth: NPM_TOKEN carries base64(user:password) for _auth
            sh 'export NPM_TOKEN=$(printf "%s:%s" "$NEXUS_NPM_USR" "$NEXUS_NPM_PSW" | base64 | tr -d "\\n") && ./scripts/publish.sh push'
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

