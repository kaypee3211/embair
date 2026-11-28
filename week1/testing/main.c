#include "gps.h"
#include <time.h>
#include <stdio.h>
#include <stdlib.h>


float gpsLatLon[16];  

int main() {
    srand((float)time(NULL));
    float r = rand();
    
    ringBuffer gpsLocation = {
        .array = gpsLatLon,
        .start = 0,
        .tail = 0,
        .maxlen = 16
    };
    //argument is pointer to array
    addLatLon(&gpsLocation,r);
    pushLatLon(&gpsLocation);
    float wynik = 0;

    peekLatLon(&gpsLocation, &wynik);
    return 0;

}